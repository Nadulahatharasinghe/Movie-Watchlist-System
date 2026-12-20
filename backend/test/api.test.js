import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, test } from "node:test";
import { createApp } from "../src/app.js";

const servers = new Set();
const temporaryDirectories = new Set();

async function startServer(dataFile) {
  const instance = createApp({ dataFile });
  await instance.store.initialize();
  const server = await new Promise((resolve) => {
    const listeningServer = instance.app.listen(0, "127.0.0.1", () => resolve(listeningServer));
  });
  servers.add(server);
  return {
    baseUrl: `http://127.0.0.1:${server.address().port}/api`,
    close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  };
}

async function makeDataFile(t, contents) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "movie-watchlist-"));
  temporaryDirectories.add(directory);
  const file = path.join(directory, "movies.json");
  if (contents !== undefined) await writeFile(file, contents, "utf8");
  return file;
}

afterEach(async () => {
  for (const server of servers) {
    await new Promise((resolve) => server.close(() => resolve()));
  }
  servers.clear();
  for (const directory of temporaryDirectories) {
    await rm(directory, { recursive: true, force: true });
  }
  temporaryDirectories.clear();
});

test("lists and filters the seeded collection and returns calculated statistics", async (t) => {
  const file = await makeDataFile(t);
  const { baseUrl } = await startServer(file);
  const allResponse = await fetch(`${baseUrl}/movies`);
  assert.equal(allResponse.status, 200);
  const all = await allResponse.json();
  assert.equal(all.count, 5);
  assert.equal(all.data[0].title, "Arrival");

  const filteredResponse = await fetch(`${baseUrl}/movies?q=dune&genre=Science%20Fiction&status=WATCHED&minRating=8`);
  const filtered = await filteredResponse.json();
  assert.equal(filtered.count, 1);
  assert.equal(filtered.data[0].title, "Dune: Part Two");

  const statsResponse = await fetch(`${baseUrl}/statistics`);
  const stats = (await statsResponse.json()).data;
  assert.equal(stats.totals.totalMovies, 5);
  assert.equal(stats.totals.watchedMovies, 2);
  assert.equal(stats.totals.averageRating, 8.5);
  assert.equal(stats.totals.totalWatchTimeMinutes, 272);
  assert.ok(stats.genreDistribution.some((entry) => entry.genre === "Science Fiction" && entry.count === 2));
  assert.equal(stats.viewingActivity.length, 6);
});

test("validates requests and supports movie CRUD with watched-date tracking", async (t) => {
  const file = await makeDataFile(t);
  const { baseUrl } = await startServer(file);

  const invalid = await fetch(`${baseUrl}/movies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Bad rating", rating: 11 })
  });
  assert.equal(invalid.status, 400);
  assert.ok((await invalid.json()).details.rating);

  const create = await fetch(`${baseUrl}/movies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Moonlight", releaseYear: 2016, genre: "Drama", duration: 111, status: "PLANNED", rating: 9 })
  });
  assert.equal(create.status, 201);
  const created = (await create.json()).data;
  assert.equal(created.status, "PLANNED");
  assert.equal(created.watchedDate, null);

  const update = await fetch(`${baseUrl}/movies/${created.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "WATCHED", review: "A beautiful film.", isFavorite: true })
  });
  assert.equal(update.status, 200);
  const updated = (await update.json()).data;
  assert.equal(updated.status, "WATCHED");
  assert.ok(updated.watchedDate);
  assert.equal(updated.review, "A beautiful film.");
  assert.equal(updated.isFavorite, true);

  const reviewUpdate = await fetch(`${baseUrl}/movies/${created.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ review: "A beautiful film, revisited." })
  });
  assert.equal((await reviewUpdate.json()).data.watchedDate, updated.watchedDate);

  const detail = await fetch(`${baseUrl}/movies/${created.id}`);
  assert.equal((await detail.json()).data.title, "Moonlight");
  const remove = await fetch(`${baseUrl}/movies/${created.id}`, { method: "DELETE" });
  assert.equal(remove.status, 204);
  assert.equal((await fetch(`${baseUrl}/movies/${created.id}`)).status, 404);
});

test("persists writes across store restarts and serializes concurrent creates", async (t) => {
  const file = await makeDataFile(t);
  const first = await startServer(file);
  const responses = await Promise.all(Array.from({ length: 6 }, (_, index) => fetch(`${first.baseUrl}/movies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: `Concurrent film ${index}` })
  })));
  assert.ok(responses.every((response) => response.status === 201));
  await first.close();
  servers.clear();

  const second = await startServer(file);
  const response = await fetch(`${second.baseUrl}/movies`);
  const body = await response.json();
  assert.equal(body.count, 11);
  assert.equal(body.data.filter((movie) => movie.title.startsWith("Concurrent film")).length, 6);
});

test("refuses corrupted JSON without replacing the file", async (t) => {
  const file = await makeDataFile(t, "{not valid json");
  const instance = createApp({ dataFile: file });
  await assert.rejects(instance.store.initialize(), /invalid JSON/);
  assert.equal(await readFile(file, "utf8"), "{not valid json");
});
