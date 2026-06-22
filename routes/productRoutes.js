const express = require("express");
const controller = require("../controllers/productController");
const asyncHandler = require("../middleware/asyncHandler");
const { validateIdParam } = require("../middleware/validation");

const router = express.Router();

router.get("/product/:id", validateIdParam, asyncHandler(controller.productDetails));

module.exports = router;
