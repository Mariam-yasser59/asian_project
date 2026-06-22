const db = require("../config/db");

function createOrderCode() {
  return `ABH-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

async function createOrder(userId, orderData, items) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const orderCode = createOrderCode();
    const [orderResult] = await connection.query(
      `INSERT INTO orders
        (user_id, order_code, full_name, email, phone, address, city, country, payment_method, total_amount, status, payment_status, stripe_session_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        orderCode,
        orderData.full_name,
        orderData.email,
        orderData.phone,
        orderData.address,
        orderData.city,
        orderData.country,
        orderData.payment_method,
        orderData.total_amount,
        orderData.status || "Pending",
        orderData.payment_status || "Pending",
        orderData.stripe_session_id || null,
      ]
    );

    for (const item of items) {
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price, price_text)
         VALUES (?, ?, ?, ?, ?)`,
        [orderResult.insertId, item.product_id, item.quantity, item.price, item.price_text || null]
      );
    }

    await connection.query(
      `INSERT INTO tracking (order_id, order_code, status, note)
       VALUES (?, ?, ?, ?)`,
      [
        orderResult.insertId,
        orderCode,
        orderData.status || "Pending",
        orderData.note || "Your order has been created.",
      ]
    );

    await connection.commit();
    return { id: orderResult.insertId, order_code: orderCode };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function updateOrderAfterStripe(orderId, data) {
  await db.query(
    `UPDATE orders
      SET payment_status = ?, status = ?, stripe_session_id = COALESCE(?, stripe_session_id)
     WHERE id = ?`,
    [data.payment_status, data.status, data.stripe_session_id || null, orderId]
  );
  await addTrackingEvent(orderId, data.order_code, data.status, data.note);
}

async function addTrackingEvent(orderId, orderCode, status, note) {
  return db.query(
    `INSERT INTO tracking (order_id, order_code, status, note)
     VALUES (?, ?, ?, ?)`,
    [orderId, orderCode, status, note || null]
  );
}

async function updateOrderStatus(orderId, status, note) {
  const order = await getOrderById(orderId);
  if (!order) {
    return null;
  }

  await db.query("UPDATE orders SET status = ? WHERE id = ?", [status, orderId]);
  await addTrackingEvent(orderId, order.order_code, status, note);
  return order;
}

async function getAllOrders(filters = {}) {
  const params = [];
  let sql = `SELECT id, order_code, full_name, email, phone, total_amount, status, payment_status, payment_method, created_at
             FROM orders
             WHERE 1=1`;

  if (filters.status) {
    sql += " AND status = ?";
    params.push(filters.status);
  }

  if (filters.paymentStatus) {
    sql += " AND payment_status = ?";
    params.push(filters.paymentStatus);
  }

  sql += " ORDER BY created_at DESC";

  const [rows] = await db.query(sql, params);
  return rows;
}

async function getOrderById(id) {
  const [rows] = await db.query("SELECT * FROM orders WHERE id = ?", [id]);
  return rows[0];
}

async function getOrderByCode(orderCode) {
  const [rows] = await db.query("SELECT * FROM orders WHERE order_code = ?", [orderCode]);
  return rows[0];
}

async function getOrderByStripeSession(sessionId) {
  const [rows] = await db.query("SELECT * FROM orders WHERE stripe_session_id = ?", [sessionId]);
  return rows[0];
}

async function getTrackingByOrderCode(orderCode) {
  const [rows] = await db.query(
    `SELECT
      o.order_code,
      o.status AS order_status,
      o.payment_status,
      o.created_at,
      oi.quantity,
      COALESCE(oi.price_text, CAST(oi.price AS CHAR)) AS item_price,
      p.name
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     LEFT JOIN products p ON p.id = oi.product_id
     WHERE o.order_code = ?`,
    [orderCode]
  );

  if (!rows.length) {
    return null;
  }

  const [events] = await db.query(
    `SELECT status, note, updated_at
     FROM tracking
     WHERE order_code = ?
     ORDER BY updated_at DESC`,
    [orderCode]
  );

  return {
    order_code: rows[0].order_code,
    status: rows[0].order_status,
    payment_status: rows[0].payment_status,
    created_at: rows[0].created_at,
    items: rows
      .filter((row) => row.name)
      .map((row) => ({
        name: row.name,
        quantity: row.quantity,
        item_price: row.item_price,
      })),
    events,
  };
}

async function getRecentOrders(limit = 20) {
  const [rows] = await db.query(
    `SELECT id, order_code, full_name, total_amount, status, payment_status, payment_method, created_at
     FROM orders
     ORDER BY created_at DESC
     LIMIT ?`,
    [limit]
  );
  return rows;
}

module.exports = {
  createOrder,
  updateOrderAfterStripe,
  updateOrderStatus,
  getAllOrders,
  getOrderById,
  getOrderByCode,
  getOrderByStripeSession,
  getTrackingByOrderCode,
  getRecentOrders,
  addTrackingEvent,
};
