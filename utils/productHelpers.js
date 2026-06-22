function parsePriceValue(rawPrice) {
  if (rawPrice === null || typeof rawPrice === "undefined" || rawPrice === "") {
    return null;
  }

  const match = String(rawPrice).match(/\d+(?:\.\d+)?/);
  return match ? Number.parseFloat(match[0]) : null;
}

function parseQuantityValue(rawQuantity) {
  if (rawQuantity === null || typeof rawQuantity === "undefined" || rawQuantity === "") {
    return null;
  }

  const normalized = String(rawQuantity).trim();
  if (!normalized) {
    return null;
  }

  const numbers = normalized.match(/\d+(?:\.\d+)?/g);
  if (!numbers) {
    return null;
  }

  return numbers.map(Number).reduce((sum, value) => sum + value, 0);
}

function computeStockStatus(quantityValue, quantityText) {
  if (quantityValue === 0) {
    return "Out of Stock";
  }

  if (typeof quantityValue === "number" && !Number.isNaN(quantityValue)) {
    if (quantityValue > 5) {
      return "In Stock";
    }

    if (quantityValue >= 1) {
      return "Low Stock";
    }
  }

  if (quantityText && String(quantityText).trim()) {
    return "In Stock";
  }

  return "In Stock";
}

function formatPrice(product) {
  if (product.price_text) {
    return product.price_text;
  }

  if (product.price === null || typeof product.price === "undefined") {
    return null;
  }

  return Number(product.price).toFixed(2);
}

module.exports = {
  parsePriceValue,
  parseQuantityValue,
  computeStockStatus,
  formatPrice,
};
