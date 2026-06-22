class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

function notFoundHandler(req, res) {
  res.status(404).render("pages/404", {
    title: "Page Not Found",
  });
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 ? "Something went wrong on our side. Please try again." : err.message;

  if (statusCode >= 500) {
    console.error(err);
  }

  if (req.session) {
    req.session.error = message;
  }

  if (req.xhr || req.headers.accept?.includes("application/json")) {
    return res.status(statusCode).json({ error: message });
  }

  if (req.method === "GET" && statusCode < 500) {
    return res.status(statusCode).render("pages/error", {
      title: "Request Error",
      statusCode,
      message,
    });
  }

  if (req.headers.referer) {
    return res.redirect("back");
  }

  return res.status(statusCode).render("pages/error", {
    title: "Something Went Wrong",
    statusCode,
    message,
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
