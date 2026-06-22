const orderModel = require("../models/orderModel");

async function trackPage(req, res) {
  const orderCode = req.query.orderCode || "";
  let tracking = null;

  if (orderCode) {
    tracking = await orderModel.getTrackingByOrderCode(orderCode);
  }

  res.render("pages/track-order", {
    title: "Track Order",
    orderCode,
    tracking,
  });
}

module.exports = {
  trackPage,
};
