const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const controller = require("../controllers/adminController");
const { ensureAdmin, authorizeAdminRoles } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { createRateLimiter } = require("../middleware/security");
const { validateIdParam, validateProduct } = require("../middleware/validation");
const { AppError } = require("../middleware/errorHandler");

const uploadDir = path.join(__dirname, "..", "public", "images", "uploads");
const importDir = path.join(__dirname, "..", "public", "images", "imports");
fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(importDir, { recursive: true });

const imageStorage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`);
  },
});

const imageUpload = multer({
  storage: imageStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
    if (!allowedTypes.has(file.mimetype)) {
      return cb(new AppError("Only JPG, PNG, WEBP, and GIF images are allowed.", 400));
    }
    cb(null, true);
  },
});

const importUpload = multer({
  dest: importDir,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!/\.(xlsx|csv)$/i.test(file.originalname)) {
      return cb(new AppError("Only .xlsx and .csv files are supported for imports.", 400));
    }
    cb(null, true);
  },
});

const router = express.Router();
const adminLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 120,
  message: "Too many admin actions detected. Please try again shortly.",
});

router.get("/admin/dashboard", ensureAdmin, asyncHandler(controller.dashboard));
router.get("/admin/orders", ensureAdmin, asyncHandler(controller.ordersPage));
router.post(
  "/admin/products",
  ensureAdmin,
  authorizeAdminRoles("super_admin", "admin", "manager"),
  adminLimiter,
  imageUpload.single("product_image"),
  validateProduct,
  asyncHandler(controller.create)
);
router.post(
  "/admin/products/:id",
  ensureAdmin,
  authorizeAdminRoles("super_admin", "admin", "manager"),
  adminLimiter,
  validateIdParam,
  imageUpload.single("product_image"),
  validateProduct,
  asyncHandler(controller.update)
);
router.post(
  "/admin/products/:id/delete",
  ensureAdmin,
  authorizeAdminRoles("super_admin", "admin"),
  adminLimiter,
  validateIdParam,
  asyncHandler(controller.remove)
);
router.post(
  "/admin/import",
  ensureAdmin,
  authorizeAdminRoles("super_admin", "admin"),
  adminLimiter,
  importUpload.single("inventory_file"),
  asyncHandler(controller.importInventory)
);
router.post(
  "/admin/orders/:id/status",
  ensureAdmin,
  authorizeAdminRoles("super_admin", "admin", "manager", "staff"),
  adminLimiter,
  validateIdParam,
  asyncHandler(controller.updateOrderStatus)
);

module.exports = router;
