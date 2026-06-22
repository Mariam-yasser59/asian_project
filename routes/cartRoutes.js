const express = require("express");
const controller = require("../controllers/cartController");
const { ensureUser } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { validateCart, validateCartUpdate, validateIdParam } = require("../middleware/validation");

const router = express.Router();

router.get("/cart", ensureUser, asyncHandler(controller.showCart));
router.post("/cart/add", ensureUser, validateCart, asyncHandler(controller.addToCart));
router.post("/cart/:id/update", ensureUser, validateCartUpdate, asyncHandler(controller.updateCart));
router.post("/cart/:id/delete", ensureUser, validateIdParam, asyncHandler(controller.removeCart));

module.exports = router;
