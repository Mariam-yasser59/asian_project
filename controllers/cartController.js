const cartModel = require("../models/cartModel");
const productModel = require("../models/productModel");
const { AppError } = require("../middleware/errorHandler");

async function showCart(req, res) {
  const items = await cartModel.getCartItemsByUser(req.user.id);
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);

  res.render("pages/cart", {
    title: "Cart",
    items,
    subtotal,
  });
}

async function addToCart(req, res) {
  const product = await productModel.getProductById(req.body.product_id, { admin: true });

  if (!product) {
    throw new AppError("Product not found.", 404);
  }

  if (product.price === null) {
    throw new AppError("This product does not have a sellable price yet.", 400);
  }

  if (product.stock_status === "Out of Stock") {
    throw new AppError("This product is currently out of stock.", 400);
  }

  if (
    product.quantity_value !== null &&
    product.quantity_value !== undefined &&
    req.body.quantity > Number(product.quantity_value)
  ) {
    throw new AppError("Requested quantity is not available in stock.", 400);
  }

  await cartModel.addToCart(req.user.id, req.body.product_id, req.body.quantity);
  req.session.message = "Product added to your cart.";
  res.redirect("/cart");
}

async function updateCart(req, res) {
  await cartModel.updateCartItem(req.params.id, req.body.quantity);
  req.session.message = "Cart updated.";
  res.redirect("/cart");
}

async function removeCart(req, res) {
  await cartModel.removeCartItem(req.params.id);
  req.session.message = "Item removed from cart.";
  res.redirect("/cart");
}

module.exports = {
  showCart,
  addToCart,
  updateCart,
  removeCart,
};
