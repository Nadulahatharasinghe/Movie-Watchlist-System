import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dataDirectory = path.dirname(fileURLToPath(import.meta.url));
const defaultFile = path.resolve(dataDirectory, "../data/movies.json");

const seedMovies = [
  {
    id: "sample-dune",
    title: "Dune: Part Two",
    releaseYear: 2024,
    genre: "Science Fiction",
    duration: 166,
    director: "Denis Villeneuve",
    posterUrl: "",
    description: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    status: "WATCHED",
    rating: 9,
    review: "A vast, immersive return to Arrakis with unforgettable imagery.",
    isFavorite: true,
    addedDate: "2026-10-22T10:00:00.000Z",
    watchedDate: "2026-11-08T20:00:00.000Z"
  },
  {
    id: "sample-past-lives",
    title: "Past Lives",
    releaseYear: 2023,
    genre: "Romance",
    duration: 106,
    director: "Celine Song",
    posterUrl: "",
    description: "Two deeply connected childhood friends are wrested apart after one family emigrates from South Korea.",
    status: "WATCHED",
    rating: 8,
    review: "Quiet, tender, and beautifully observed.",
    isFavorite: false,
    addedDate: "2026-11-20T12:00:00.000Z",
    watchedDate: "2026-12-04T19:30:00.000Z"
  },
  {
    id: "sample-perfect-days",
    title: "Perfect Days",
    releaseYear: 2023,
    genre: "Drama",
    duration: 124,
    director: "Wim Wenders",
    posterUrl: "",
    description: "Hirayama finds quiet beauty in the rituals and small encounters that shape his days in Tokyo.",
    status: "WATCHING",
    rating: null,
    review: "",
    isFavorite: true,
    addedDate: "2026-12-11T08:30:00.000Z",
    watchedDate: null
  },
  {
    id: "sample-spider-verse",
    title: "Spider-Man: Across the Spider-Verse",
    releaseYear: 2023,
    genre: "Animation",
    duration: 140,
    director: "Joaquim Dos Santos",
    posterUrl: "",
    description: "Miles Morales swings into a multiverse-spanning adventure alongside a new team of Spider-People.",
    status: "PLANNED",
    rating: null,
    review: "",
    isFavorite: false,
    addedDate: "2026-12-14T14:00:00.000Z",
    watchedDate: null
  },
  {
    id: "sample-arrival",
    title: "Arrival",
    releaseYear: 2016,
    genre: "Science Fiction",
    duration: 116,
    director: "Denis Villeneuve",
    posterUrl: "",
    description: "A linguist works to communicate with mysterious visitors as their arrival changes the world.",
    status: "PLANNED",
    rating: null,
    review: "",
    isFavorite: false,
    "addedDate": "2026-12-16T09:00:00.000Z",
    watchedDate: null
  }
];

function isValidMovieList(value) {
  const isDate = (date) => typeof date === "string" && Number.isFinite(Date.parse(date));
  return Array.isArray(value) && value.every((movie) =>
    movie &&
    typeof movie.id === "string" && movie.id.length > 0 &&
    typeof movie.title === "string" && movie.title.trim().length > 0 &&
    (movie.releaseYear === null || (Number.isInteger(movie.releaseYear) && movie.releaseYear >= 1888)) &&
    typeof movie.genre === "string" &&
    (movie.duration === null || (Number.isInteger(movie.duration) && movie.duration > 0)) &&
    typeof movie.director === "string" &&
    typeof movie.posterUrl === "string" &&
    typeof movie.description === "string" &&
    ["PLANNED", "WATCHING", "WATCHED"].includes(movie.status) &&
    (movie.rating === null || (Number.isInteger(movie.rating) && movie.rating >= 1 && movie.rating <= 10)) &&
    typeof movie.review === "string" &&
    typeof movie.isFavorite === "boolean" &&
    isDate(movie.addedDate) &&
    (movie.watchedDate === null || isDate(movie.watchedDate))
  );
}

export class MovieStore {
  constructor(filePath = defaultFile) {
    this.filePath = filePath;
    this.writeQueue = Promise.resolve();
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    await mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      await this.readMovies();
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      await this.writeMovies(seedMovies);
    }

    this.initialized = true;
  }

  async readMovies() {
    let contents;
    try {
      contents = await readFile(this.filePath, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") throw error;
      throw new Error(`Unable to read movie data: ${error.message}`, { cause: error });
    }

    let movies;
    try {
      movies = JSON.parse(contents);
    } catch (error) {
      throw new Error(`Movie data file contains invalid JSON: ${this.filePath}`, { cause: error });
    }

    if (!isValidMovieList(movies)) {
      throw new Error(`Movie data file has an invalid structure: ${this.filePath}`);
    }
    return movies;
  }

  async writeMovies(movies) {
    if (!isValidMovieList(movies)) throw new Error("Refusing to persist invalid movie data");
    const temporaryPath = `${this.filePath}.${randomUUID()}.tmp`;
    const contents = `${JSON.stringify(movies, null, 2)}\n`;
    try {
      await writeFile(temporaryPath, contents, { encoding: "utf8", flag: "wx" });
      await rename(temporaryPath, this.filePath);
    } catch (error) {
      await unlink(temporaryPath).catch((cleanupError) => {
        if (cleanupError.code !== "ENOENT") console.error("Could not remove temporary movie data file:", cleanupError);
      });
      throw new Error(`Unable to persist movie data: ${error.message}`, { cause: error });
    }
  }

  async update(mutator) {
    const operation = this.writeQueue.then(async () => {
      const movies = await this.readMovies();
      const result = await mutator(movies);
      if (result.changed) await this.writeMovies(movies);
      return result.value;
    });
    this.writeQueue = operation.catch(() => {});
    return operation;
  }
}

export const defaultMovieFile = defaultFile;
