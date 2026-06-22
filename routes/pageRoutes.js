const express = require("express");
const controller = require("../controllers/pageController");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(controller.home));
router.get("/shop", asyncHandler(controller.shopAll));
router.get("/new-arrivals", asyncHandler(controller.newArrivals));
router.get("/about", controller.about);
router.get("/contact", controller.contact);
router.get("/refund-policy", controller.refund);
router.get("/exchange-policy", controller.exchange);
router.get("/signup", controller.signupPage);
router.get("/signin", controller.signinPage);
router.get("/admin/login", controller.adminLoginPage);

module.exports = router;
