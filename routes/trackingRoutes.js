const express = require("express");
const controller = require("../controllers/trackingController");
const asyncHandler = require("../middleware/asyncHandler");
const { createRateLimiter } = require("../middleware/security");
const { validateTracking } = require("../middleware/validation");

const router = express.Router();
const trackingLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 40,
  message: "Too many tracking requests. Please try again shortly.",
});

router.get("/track-order", trackingLimiter, validateTracking, asyncHandler(controller.trackPage));

module.exports = router;
