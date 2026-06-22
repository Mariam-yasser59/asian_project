const express = require("express");
const controller = require("../controllers/checkoutController");
const { ensureUser } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { validateCheckout } = require("../middleware/validation");

const router = express.Router();

router.get("/checkout", ensureUser, asyncHandler(controller.checkoutPage));
router.post("/checkout", ensureUser, validateCheckout, asyncHandler(controller.placeOrder));
router.get("/checkout/success", asyncHandler(controller.stripeSuccess));
router.get("/checkout/cancel", asyncHandler(controller.stripeCancel));
router.get("/checkout/confirmation/:orderCode", asyncHandler(controller.confirmationPage));

module.exports = router;
