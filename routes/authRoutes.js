const express = require("express");
const controller = require("../controllers/authController");
const asyncHandler = require("../middleware/asyncHandler");
const { createRateLimiter } = require("../middleware/security");
const { validateSignup, validateSignin } = require("../middleware/validation");

const router = express.Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
  message: "Too many login or signup attempts. Please try again later.",
});

router.post("/signup", authLimiter, validateSignup, asyncHandler(controller.signup));
router.post("/signin", authLimiter, validateSignin, asyncHandler(controller.signin));
router.post("/admin/login", authLimiter, validateSignin, asyncHandler(controller.adminLogin));
router.get("/logout", asyncHandler(controller.logout));

module.exports = router;
