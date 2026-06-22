const db = require("../config/db");

async function getAllCategories() {
  const [rows] = await db.query("SELECT * FROM categories ORDER BY name ASC");
  return rows;
}

async function getCategoryByName(name) {
  const [rows] = await db.query("SELECT * FROM categories WHERE name = ?", [name]);
  return rows[0];
}

module.exports = {
  getAllCategories,
  getCategoryByName,
};
