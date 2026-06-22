const XLSX = require("xlsx");
const categoryModel = require("../models/categoryModel");
const productModel = require("../models/productModel");
const orderModel = require("../models/orderModel");
const { AppError } = require("../middleware/errorHandler");
const { mapCategoryName } = require("../utils/categoryHelpers");

async function dashboard(req, res) {
  const [products, categories, analytics, recentOrders] = await Promise.all([
    productModel.getAllProductsForAdmin(),
    categoryModel.getAllCategories(),
    productModel.getAdminAnalytics(),
    orderModel.getRecentOrders(),
  ]);

  res.render("admin/dashboard", {
    title: "Admin Dashboard",
    products,
    categories,
    analytics,
    recentOrders,
  });
}

async function ordersPage(req, res) {
  const [orders, analytics] = await Promise.all([
    orderModel.getAllOrders({
      status: req.query.status || "",
      paymentStatus: req.query.paymentStatus || "",
    }),
    productModel.getAdminAnalytics(),
  ]);

  res.render("admin/orders", {
    title: "All Orders",
    orders,
    analytics,
    selectedStatus: req.query.status || "",
    selectedPaymentStatus: req.query.paymentStatus || "",
  });
}

async function create(req, res) {
  const imagePath = req.file ? `/images/uploads/${req.file.filename}` : req.body.image_url;
  await productModel.createProduct({
    ...req.body,
    image_url: imagePath || null,
  });
  req.session.message = "Product added successfully.";
  res.redirect("/admin/dashboard");
}

async function update(req, res) {
  const imagePath = req.file ? `/images/uploads/${req.file.filename}` : req.body.image_url;
  const existingProduct = await productModel.getProductById(req.params.id, { admin: true });

  if (!existingProduct) {
    throw new AppError("Product not found.", 404);
  }

  await productModel.updateProduct(req.params.id, {
    ...existingProduct,
    ...req.body,
    image_url: imagePath || existingProduct.image_url || null,
  });
  req.session.message = "Product updated successfully.";
  res.redirect("/admin/dashboard");
}

async function remove(req, res) {
  const existingProduct = await productModel.getProductById(req.params.id, { admin: true });

  if (!existingProduct) {
    throw new AppError("Product not found.", 404);
  }

  await productModel.deleteProduct(req.params.id);
  req.session.message = "Product deleted successfully.";
  res.redirect("/admin/dashboard");
}

async function importInventory(req, res) {
  if (!req.file) {
    throw new AppError("Please upload an .xlsx or .csv file.", 400);
  }

  const workbook = XLSX.readFile(req.file.path);
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });
  const categories = await categoryModel.getAllCategories();
  const categoryMap = new Map(categories.map((category) => [category.name, category.id]));

  let inserted = 0;
  let updated = 0;
  const failedRows = [];

  for (const [index, row] of rows.entries()) {
    try {
      const name = String(row.name || row.Name || "").trim();
      if (!name) {
        throw new Error("Missing product name");
      }

      const mappedCategoryName =
        mapCategoryName(row.category || row.Category) || "Serums / Ampoules / Mists";
      const categoryId = categoryMap.get(mappedCategoryName) || null;
      const result = await productModel.upsertProductByName({
        name,
        category_id: categoryId,
        subcategory: String(row.subcategory || row.Subcategory || "").trim() || null,
        price_text: String(row.price || row.Price || "").trim() || null,
        quantity_text: String(row.quantity || row.Quantity || "").trim() || null,
        expiry_text: String(row.expiry || row.Expiry || "").trim() || null,
      });

      if (result === "inserted") {
        inserted += 1;
      } else {
        updated += 1;
      }
    } catch (error) {
      failedRows.push(`Row ${index + 2}: ${error.message}`);
    }
  }

  req.session.message = `Import complete. Inserted: ${inserted}, Updated: ${updated}, Failed: ${failedRows.length}.`;
  if (failedRows.length) {
    req.session.error = failedRows.slice(0, 5).join(" | ");
  }
  res.redirect("/admin/dashboard");
}

async function updateOrderStatus(req, res) {
  const allowedStatuses = new Set(["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"]);
  const status = String(req.body.status || "").trim();
  const note = String(req.body.note || "").trim() || null;

  if (!allowedStatuses.has(status)) {
    throw new AppError("Invalid order status.", 400);
  }

  const order = await orderModel.updateOrderStatus(req.params.id, status, note);
  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  req.session.message = "Order status updated.";
  res.redirect("/admin/orders");
}

module.exports = {
  dashboard,
  ordersPage,
  create,
  update,
  remove,
  importInventory,
  updateOrderStatus,
};
