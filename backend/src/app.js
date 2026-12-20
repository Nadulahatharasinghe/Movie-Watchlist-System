import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/error-handler.js";
import { createMoviesRouter } from "./routes/movies.js";
import { createStatisticsRouter } from "./routes/statistics.js";
import { MovieService } from "./services/movie-service.js";
import { MovieStore } from "./services/movie-store.js";

export function createApp({ dataFile } = {}) {
  const store = new MovieStore(dataFile);
  const movieService = new MovieService(store);
  const app = express();

  app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true }));
  app.use(express.json({ limit: "1mb" }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/movies", createMoviesRouter(movieService));
  app.use("/api/statistics", createStatisticsRouter(movieService));
  app.use((_req, res) => res.status(404).json({ error: "Route not found." }));
  app.use(errorHandler);

  return { app, store };
}
