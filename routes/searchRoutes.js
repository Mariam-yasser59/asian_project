const express = require("express");
const controller = require("../controllers/searchController");
const asyncHandler = require("../middleware/asyncHandler");
const { createRateLimiter } = require("../middleware/security");
const { validateSearch } = require("../middleware/validation");

const router = express.Router();
const searchLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 60,
  message: "Too many searches from this session. Please wait a moment and try again.",
});

router.get("/search", searchLimiter, validateSearch, asyncHandler(controller.search));

module.exports = router;
