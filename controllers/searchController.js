const categoryModel = require("../models/categoryModel");
const productModel = require("../models/productModel");

async function search(req, res) {
  const query = req.query.q || "";
  const [categories, products] = await Promise.all([
    categoryModel.getAllCategories(),
    productModel.getAllProducts({ search: query }),
  ]);

  res.render("pages/search-results", {
    title: "Search Results",
    query,
    categories,
    products,
  });
}

module.exports = {
  search,
};
