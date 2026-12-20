export function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (res.headersSent) return;
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body contains invalid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  res.status(500).json({ error: "An unexpected server error occurred." });
}
