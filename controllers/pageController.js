const categoryModel = require("../models/categoryModel");
const productModel = require("../models/productModel");

async function home(req, res) {
  const [categories, featuredProducts, newArrivals] = await Promise.all([
    categoryModel.getAllCategories(),
    productModel.getFeaturedProducts(4),
    productModel.getNewArrivals(4),
  ]);

  res.render("pages/home", {
    title: "Asian Beauty House",
    categories,
    featuredProducts,
    newArrivals,
  });
}

async function shopAll(req, res) {
  const [categories, products] = await Promise.all([
    categoryModel.getAllCategories(),
    productModel.getAllProducts({ categoryId: req.query.category || null }),
  ]);

  res.render("pages/shop", {
    title: "Shop All",
    categories,
    products,
    selectedCategory: req.query.category || "",
    pageHeading: "Shop All",
  });
}

async function newArrivals(req, res) {
  const [categories, products] = await Promise.all([
    categoryModel.getAllCategories(),
    productModel.getNewArrivals(20),
  ]);

  res.render("pages/shop", {
    title: "New Arrivals",
    categories,
    products,
    selectedCategory: "",
    pageHeading: "New Arrivals",
  });
}

function staticPage(view, title) {
  return (req, res) => res.render(`pages/${view}`, { title });
}

module.exports = {
  home,
  shopAll,
  newArrivals,
  about: staticPage("about", "About Us"),
  contact: staticPage("contact", "Contact Us"),
  refund: (req, res) => res.redirect("/exchange-policy"),
  exchange: staticPage("exchange", "Exchange / Refund Policy"),
  signupPage: staticPage("signup", "Sign Up"),
  signinPage: staticPage("signin", "Sign In"),
  adminLoginPage: staticPage("admin-login", "Admin Login"),
};
