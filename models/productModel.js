const db = require("../config/db");
const {
  parsePriceValue,
  parseQuantityValue,
  computeStockStatus,
} = require("../utils/productHelpers");

function mapProductPayload(product) {
  const priceText =
    product.price_text !== undefined
      ? product.price_text
      : product.price !== null && product.price !== undefined
        ? String(product.price)
        : null;
  const quantityText =
    product.quantity_text !== undefined
      ? product.quantity_text
      : product.quantity_value !== null && product.quantity_value !== undefined
        ? String(product.quantity_value)
        : null;
  const priceValue =
    product.price !== undefined && product.price !== null ? Number(product.price) : parsePriceValue(priceText);
  const quantityValue =
    product.quantity_value !== undefined && product.quantity_value !== null
      ? Number(product.quantity_value)
      : parseQuantityValue(quantityText);
  const stockStatus =
    product.stock_status || computeStockStatus(quantityValue, quantityText);

  return {
    name: product.name || null,
    category_id: product.category_id || null,
    subcategory: product.subcategory || null,
    price: Number.isFinite(priceValue) ? priceValue : null,
    price_text: priceText || null,
    quantity_value: Number.isFinite(quantityValue) ? quantityValue : null,
    quantity_text: quantityText || null,
    expiry_text: product.expiry_text || null,
    image_url: product.image_url || null,
    description: product.description || null,
    stock_status: stockStatus,
    is_new_arrival: product.is_new_arrival ? 1 : 0,
    is_best_seller: product.is_best_seller ? 1 : 0,
  };
}

function publicSelect() {
  return `SELECT
      p.id,
      p.name,
      p.price,
      p.price_text,
      p.image_url,
      p.description,
      p.stock_status,
      p.is_new_arrival,
      p.is_best_seller,
      p.subcategory,
      c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id`;
}

function adminSelect() {
  return `SELECT
      p.*,
      c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id`;
}

async function getFeaturedProducts(limit = 8) {
  let [rows] = await db.query(
    `${publicSelect()}
     WHERE p.is_best_seller = 1
     ORDER BY p.created_at DESC
     LIMIT ?`,
    [limit]
  );

  if (!rows.length) {
    [rows] = await db.query(
      `${publicSelect()}
       ORDER BY p.created_at DESC
       LIMIT ?`,
      [limit]
    );
  }

  return rows;
}

async function getNewArrivals(limit = 8) {
  let [rows] = await db.query(
    `${publicSelect()}
     WHERE p.is_new_arrival = 1
     ORDER BY p.created_at DESC
     LIMIT ?`,
    [limit]
  );

  if (!rows.length) {
    [rows] = await db.query(
      `${publicSelect()}
       ORDER BY p.created_at DESC
       LIMIT ?`,
      [limit]
    );
  }

  return rows;
}

async function getAllProducts(filters = {}) {
  const params = [];
  let sql = `${publicSelect()} WHERE 1=1`;

  if (filters.categoryId) {
    sql += " AND p.category_id = ?";
    params.push(filters.categoryId);
  }

  if (filters.search) {
    sql += " AND (p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ? OR p.subcategory LIKE ?)";
    const likeTerm = `%${filters.search}%`;
    params.push(likeTerm, likeTerm, likeTerm, likeTerm);
  }

  sql += " ORDER BY c.name ASC, p.name ASC";
  const [rows] = await db.query(sql, params);
  return rows;
}

async function getAllProductsForAdmin() {
  const [rows] = await db.query(`${adminSelect()} ORDER BY c.name ASC, p.name ASC`);
  return rows;
}

async function getProductById(id, options = {}) {
  const sql = options.admin ? adminSelect() : publicSelect();
  const [rows] = await db.query(`${sql} WHERE p.id = ?`, [id]);
  return rows[0];
}

async function getProductByName(name) {
  const [rows] = await db.query("SELECT * FROM products WHERE BINARY name = ?", [name]);
  return rows[0];
}

async function createProduct(product) {
  const mapped = mapProductPayload(product);
  const [result] = await db.query(
    `INSERT INTO products
      (name, category_id, subcategory, price, price_text, quantity_value, quantity_text, expiry_text, image_url, description, stock_status, is_new_arrival, is_best_seller)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      mapped.name,
      mapped.category_id,
      mapped.subcategory,
      mapped.price,
      mapped.price_text,
      mapped.quantity_value,
      mapped.quantity_text,
      mapped.expiry_text,
      mapped.image_url,
      mapped.description,
      mapped.stock_status,
      mapped.is_new_arrival,
      mapped.is_best_seller,
    ]
  );
  return result;
}

async function updateProduct(id, product) {
  const mapped = mapProductPayload(product);
  const [result] = await db.query(
    `UPDATE products
      SET name = ?, category_id = ?, subcategory = ?, price = ?, price_text = ?, quantity_value = ?, quantity_text = ?, expiry_text = ?, image_url = ?, description = ?, stock_status = ?, is_new_arrival = ?, is_best_seller = ?
     WHERE id = ?`,
    [
      mapped.name,
      mapped.category_id,
      mapped.subcategory,
      mapped.price,
      mapped.price_text,
      mapped.quantity_value,
      mapped.quantity_text,
      mapped.expiry_text,
      mapped.image_url,
      mapped.description,
      mapped.stock_status,
      mapped.is_new_arrival,
      mapped.is_best_seller,
      id,
    ]
  );
  return result;
}

async function deleteProduct(id) {
  const [result] = await db.query("DELETE FROM products WHERE id = ?", [id]);
  return result;
}

async function upsertProductByName(product) {
  const existing = await getProductByName(product.name);
  if (existing) {
    await updateProduct(existing.id, {
      ...existing,
      ...product,
      image_url: product.image_url || existing.image_url,
      description: product.description || existing.description,
      is_new_arrival:
        product.is_new_arrival !== undefined ? product.is_new_arrival : existing.is_new_arrival,
      is_best_seller:
        product.is_best_seller !== undefined ? product.is_best_seller : existing.is_best_seller,
    });
    return "updated";
  }

  await createProduct(product);
  return "inserted";
}

async function getAdminAnalytics() {
  const [[totals]] = await db.query(
    `SELECT
      COUNT(*) AS total_products,
      SUM(CASE WHEN stock_status = 'Low Stock' THEN 1 ELSE 0 END) AS low_stock_products
     FROM products`
  );
  const [[orders]] = await db.query(
    `SELECT
      COUNT(*) AS total_orders,
      COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN total_amount ELSE 0 END), 0) AS total_revenue
     FROM orders`
  );
  const [topSellingProducts] = await db.query(
    `SELECT p.name, COALESCE(SUM(oi.quantity), 0) AS units_sold
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     GROUP BY p.id, p.name
     ORDER BY units_sold DESC, p.name ASC
     LIMIT 5`
  );
  const [ordersPerDay] = await db.query(
    `SELECT DATE(created_at) AS day, COUNT(*) AS total_orders
     FROM orders
     GROUP BY DATE(created_at)
     ORDER BY day ASC`
  );
  const [revenuePerDay] = await db.query(
    `SELECT DATE(created_at) AS day, COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN total_amount ELSE 0 END), 0) AS total_revenue
     FROM orders
     GROUP BY DATE(created_at)
     ORDER BY day ASC`
  );

  return {
    totals: {
      ...totals,
      ...orders,
    },
    topSellingProducts,
    ordersPerDay,
    revenuePerDay,
  };
}

module.exports = {
  getFeaturedProducts,
  getNewArrivals,
  getAllProducts,
  getAllProductsForAdmin,
  getProductById,
  getProductByName,
  createProduct,
  updateProduct,
  deleteProduct,
  upsertProductByName,
  getAdminAnalytics,
};
