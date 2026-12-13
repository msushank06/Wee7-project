export function notFoundHandler(req, res, next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === "ValidationError") {
    return res.status(400).json({ success: false, message: "Validation failed.", errors: Object.values(err.errors).map(e => e.message) });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid resource identifier or field value." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "A resource with that value already exists." });
  }
  const status = Number.isInteger(err.statusCode) ? err.statusCode : 500;
  return res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error. Please try again later." : err.message
  });
}
