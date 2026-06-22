const db = require("../config/db");

async function createUser(user) {
  const [result] = await db.query(
    "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
    [user.full_name, user.email, user.password]
  );
  return result;
}

async function getUserByEmail(email) {
  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
}

async function getUserById(id) {
  const [rows] = await db.query(
    "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
    [id]
  );
  return rows[0];
}

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
};
