const db = require("../config/db");

async function getCartItemsByUser(userId) {
  const [rows] = await db.query(
    `SELECT
      cart.id,
      cart.quantity,
      p.id AS product_id,
      p.name,
      p.price,
      p.price_text,
      p.image_url,
      p.stock_status
     FROM cart
     JOIN products p ON p.id = cart.product_id
     WHERE cart.user_id = ?`,
    [userId]
  );
  return rows;
}

async function addToCart(userId, productId, quantity) {
  const [existing] = await db.query(
    "SELECT * FROM cart WHERE user_id = ? AND product_id = ?",
    [userId, productId]
  );

  if (existing.length) {
    return db.query("UPDATE cart SET quantity = quantity + ? WHERE id = ?", [
      quantity,
      existing[0].id,
    ]);
  }

  return db.query(
    "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)",
    [userId, productId, quantity]
  );
}

async function updateCartItem(cartId, quantity) {
  return db.query("UPDATE cart SET quantity = ? WHERE id = ?", [quantity, cartId]);
}

async function removeCartItem(cartId) {
  return db.query("DELETE FROM cart WHERE id = ?", [cartId]);
}

async function clearCart(userId) {
  return db.query("DELETE FROM cart WHERE user_id = ?", [userId]);
}

module.exports = {
  getCartItemsByUser,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
