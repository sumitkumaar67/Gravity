export const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image must be 5 MB or smaller"
        : err.message;
    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (err.message === "Only JPG, PNG, WEBP, and AVIF images are allowed") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  const status = err.statusCode || 500;

  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error" : err.message,
  });
};