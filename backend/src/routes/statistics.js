import { Router } from "express";

export function createStatisticsRouter(movieService) {
  const router = Router();
  router.get("/", async (_req, res, next) => {
    try {
      res.json({ data: await movieService.statistics() });
    } catch (error) {
      next(error);
    }
  });
  return router;
}
