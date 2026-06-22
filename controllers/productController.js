const categoryModel = require("../models/categoryModel");
const productModel = require("../models/productModel");

async function productDetails(req, res) {
  const [product, categories] = await Promise.all([
    productModel.getProductById(req.params.id),
    categoryModel.getAllCategories(),
  ]);

  if (!product) {
    return res.status(404).render("pages/404", { title: "Product Not Found" });
  }

  res.render("pages/product-details", {
    title: product.name,
    product,
    categories,
  });
}

module.exports = {
  productDetails,
};
