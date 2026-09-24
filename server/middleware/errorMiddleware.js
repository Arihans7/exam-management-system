// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Mongoose schema validation
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    return res.status(400).json({ success: false, message });
  }

  // Invalid ObjectId in params/body
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  // Unique index violation
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "value";
    return res.status(409).json({
      success: false,
      message: `That ${field} is already in use`,
    });
  }

  // Malformed JSON body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Request body is not valid JSON",
    });
  }

  console.error(err);

  res.status(err.statusCode || 500).json({
    success: false,
    message:
      err.statusCode && err.message
        ? err.message
        : "Something went wrong on the server. Please try again.",
  });
};

module.exports = errorHandler;
