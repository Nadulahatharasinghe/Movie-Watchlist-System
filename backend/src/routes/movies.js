import { Router } from "express";
import { createMovieController } from "../controllers/movie-controller.js";

export function createMoviesRouter(movieService) {
  const router = Router();
  const controller = createMovieController(movieService);

  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", controller.create);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
