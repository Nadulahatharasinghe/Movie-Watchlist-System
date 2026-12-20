import { createApp } from "./app.js";

const port = Number(process.env.PORT) || 4000;
const { app, store } = createApp();

try {
  await store.initialize();
  app.listen(port, () => {
    console.log(`Movie Watchlist API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Could not initialize movie storage:", error);
  process.exitCode = 1;
}
