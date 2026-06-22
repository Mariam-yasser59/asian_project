const db = require("../config/db");

async function getAdminByEmail(email) {
  const [rows] = await db.query("SELECT * FROM admins WHERE email = ?", [email]);
  return rows[0];
}

async function getAdminById(id) {
  const [rows] = await db.query(
    "SELECT id, full_name, email, role, created_at FROM admins WHERE id = ?",
    [id]
  );
  return rows[0];
}

module.exports = {
  getAdminByEmail,
  getAdminById,
};
