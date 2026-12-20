import { validateMovie } from "../services/movie-service.js";

export function createMovieController(movieService) {
  return {
    list: async (req, res, next) => {
      try {
        const movies = await movieService.list(req.query);
        res.json({ data: movies, count: movies.length });
      } catch (error) {
        next(error);
      }
    },
    get: async (req, res, next) => {
      try {
        const movie = await movieService.get(req.params.id);
        if (!movie) return res.status(404).json({ error: "Movie not found." });
        res.json({ data: movie });
      } catch (error) {
        next(error);
      }
    },
    create: async (req, res, next) => {
      if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({ error: "Request body must be an object." });
      }
      const errors = validateMovie(req.body);
      if (Object.keys(errors).length) {
        return res.status(400).json({ error: "Please correct the highlighted fields.", details: errors });
      }
      try {
        const movie = await movieService.create(req.body);
        res.status(201).json({ data: movie });
      } catch (error) {
        next(error);
      }
    },
    update: async (req, res, next) => {
      if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({ error: "Request body must be an object." });
      }
      const errors = validateMovie(req.body, { partial: true });
      if (Object.keys(errors).length) {
        return res.status(400).json({ error: "Please correct the highlighted fields.", details: errors });
      }
      try {
        const movie = await movieService.update(req.params.id, req.body);
        if (!movie) return res.status(404).json({ error: "Movie not found." });
        res.json({ data: movie });
      } catch (error) {
        next(error);
      }
    },
    delete: async (req, res, next) => {
      try {
        const deleted = await movieService.delete(req.params.id);
        if (!deleted) return res.status(404).json({ error: "Movie not found." });
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    }
  };
}
