const { AppError } = require("./errorHandler");
const {
  parsePriceValue,
  parseQuantityValue,
  computeStockStatus,
} = require("../utils/productHelpers");

function cleanString(value, maxLength = 255) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/\s+/g, " ").slice(0, maxLength);
}

function cleanProductName(value, maxLength = 255) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, maxLength);
}

function cleanEmail(value) {
  return cleanString(value, 120).toLowerCase();
}

function cleanUrl(value) {
  const cleaned = cleanString(value, 500);
  if (!cleaned) {
    return "";
  }

  if (/^(https?:\/\/|\/images\/)/i.test(cleaned)) {
    return cleaned;
  }

  throw new AppError("Please provide a valid image URL or uploaded image.", 400);
}

function cleanInteger(value, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new AppError("A numeric value is invalid.", 400);
  }

  return parsed;
}

function validateSignup(req, res, next) {
  const fullName = cleanString(req.body.full_name, 120);
  const email = cleanEmail(req.body.email);
  const password = String(req.body.password || "");

  if (fullName.length < 2) {
    return next(new AppError("Please enter your full name.", 400));
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return next(new AppError("Please enter a valid email address.", 400));
  }

  if (password.length < 8) {
    return next(new AppError("Password must be at least 8 characters long.", 400));
  }

  req.body.full_name = fullName;
  req.body.email = email;
  next();
}

function validateSignin(req, res, next) {
  const email = cleanEmail(req.body.email);
  const password = String(req.body.password || "");

  if (!email || !password) {
    return next(new AppError("Email and password are required.", 400));
  }

  req.body.email = email;
  next();
}

function validateCart(req, res, next) {
  try {
    req.body.product_id = cleanInteger(req.body.product_id, { min: 1 });
    req.body.quantity = cleanInteger(req.body.quantity || 1, { min: 1, max: 20 });
    next();
  } catch (error) {
    next(error);
  }
}

function validateCartUpdate(req, res, next) {
  try {
    req.params.id = cleanInteger(req.params.id, { min: 1 });
    req.body.quantity = cleanInteger(req.body.quantity || 1, { min: 1, max: 20 });
    next();
  } catch (error) {
    next(error);
  }
}

function validateIdParam(req, res, next) {
  try {
    req.params.id = cleanInteger(req.params.id, { min: 1 });
    next();
  } catch (error) {
    next(error);
  }
}

function validateCheckout(req, res, next) {
  const allowedMethods = ["Visa (Stripe)", "Cash on Delivery"];
  const payload = {
    full_name: cleanString(req.body.full_name, 120),
    email: cleanEmail(req.body.email),
    phone: cleanString(req.body.phone, 40),
    address: cleanString(req.body.address, 255),
    city: cleanString(req.body.city, 80),
    country: cleanString(req.body.country, 80),
    payment_method: cleanString(req.body.payment_method, 100),
  };

  if (
    !payload.full_name ||
    !payload.email ||
    !payload.phone ||
    !payload.address ||
    !payload.city ||
    !payload.country
  ) {
    return next(new AppError("Please complete all shipping information fields.", 400));
  }

  if (!allowedMethods.includes(payload.payment_method)) {
    return next(new AppError("Please choose a valid payment method.", 400));
  }

  req.body = payload;
  next();
}

function validateSearch(req, res, next) {
  req.query.q = cleanString(req.query.q || "", 80);
  next();
}

function validateTracking(req, res, next) {
  req.query.orderCode = cleanString(req.query.orderCode || "", 80).replace(/[^a-zA-Z0-9-]/g, "");
  next();
}

function validateProduct(req, res, next) {
  try {
    const categoryId = req.body.category_id ? cleanInteger(req.body.category_id, { min: 1 }) : null;
    const priceText = cleanString(req.body.price_text || req.body.price || "", 80) || null;
    const quantityText =
      cleanString(req.body.quantity_text || req.body.quantity || "", 80) || null;
    const parsedQuantity = parseQuantityValue(quantityText);

    req.body = {
      name: cleanProductName(req.body.name, 200),
      category_id: categoryId,
      subcategory: cleanString(req.body.subcategory, 120) || null,
      price: parsePriceValue(priceText),
      price_text: priceText,
      quantity_value: parsedQuantity,
      quantity_text: quantityText,
      expiry_text: cleanString(req.body.expiry_text || req.body.expiry || "", 80) || null,
      image_url: req.body.image_url ? cleanUrl(req.body.image_url) : "",
      description: cleanString(req.body.description, 2000) || null,
      stock_status: computeStockStatus(parsedQuantity, quantityText),
      is_new_arrival:
        req.body.is_new_arrival === "1" || req.body.is_new_arrival === "on",
      is_best_seller:
        req.body.is_best_seller === "1" || req.body.is_best_seller === "on",
    };

    if (!req.body.name) {
      throw new AppError("Product name is required.", 400);
    }

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  validateSignup,
  validateSignin,
  validateCart,
  validateCartUpdate,
  validateIdParam,
  validateCheckout,
  validateSearch,
  validateTracking,
  validateProduct,
};
