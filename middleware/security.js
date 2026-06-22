const { AppError } = require("./errorHandler");

function setSecurityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",
      "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://js.stripe.com",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ")
  );
  next();
}

function createRateLimiter({ windowMs, maxRequests, message }) {
  const requests = new Map();

  return function rateLimiter(req, res, next) {
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const current = requests.get(key) || [];
    const recent = current.filter((timestamp) => now - timestamp < windowMs);

    recent.push(now);
    requests.set(key, recent);

    if (recent.length > maxRequests) {
      return next(new AppError(message, 429));
    }

    next();
  };
}

module.exports = {
  setSecurityHeaders,
  createRateLimiter,
};
