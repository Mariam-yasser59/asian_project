const Stripe = require("stripe");
const cartModel = require("../models/cartModel");
const orderModel = require("../models/orderModel");

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

async function checkoutPage(req, res) {
  const items = await cartModel.getCartItemsByUser(req.user.id);
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);

  res.render("pages/checkout", {
    title: "Checkout",
    items,
    subtotal,
    stripeEnabled: Boolean(process.env.STRIPE_SECRET_KEY),
  });
}

async function placeOrder(req, res) {
  const items = await cartModel.getCartItemsByUser(req.user.id);
  const total = items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);

  if (!items.length) {
    req.session.error = "Your cart is empty.";
    return res.redirect("/cart");
  }

  const unsellableItem = items.find((item) => item.price === null || item.price === undefined);
  if (unsellableItem) {
    req.session.error = `The product "${unsellableItem.name}" needs a price before checkout.`;
    return res.redirect("/cart");
  }

  if (total <= 0) {
    req.session.error = "Your order total is invalid. Please review your cart.";
    return res.redirect("/cart");
  }

  if (req.body.payment_method === "Cash on Delivery") {
    const order = await orderModel.createOrder(
      req.user.id,
      {
        ...req.body,
        total_amount: total,
        status: "Pending",
        payment_status: "Pending",
        note: "Cash on Delivery order placed successfully.",
      },
      items
    );

    await cartModel.clearCart(req.user.id);
    return res.redirect(`/checkout/confirmation/${order.order_code}`);
  }

  if (!stripe) {
    req.session.error = "Stripe is not configured yet. Please use Cash on Delivery for now.";
    return res.redirect("/checkout");
  }

  const order = await orderModel.createOrder(
    req.user.id,
    {
      ...req.body,
      total_amount: total,
      status: "Pending",
      payment_status: "Pending",
      note: "Stripe checkout session created.",
    },
    items
  );

  const baseUrl = process.env.BASE_URL || "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&orderCode=${order.order_code}`,
    cancel_url: `${baseUrl}/checkout/cancel?orderCode=${order.order_code}`,
    customer_email: req.body.email,
    line_items: items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "egp",
        unit_amount: Math.round(Number(item.price) * 100),
        product_data: {
          name: item.name,
        },
      },
    })),
    metadata: {
      orderCode: order.order_code,
      userId: String(req.user.id),
    },
  });

  await orderModel.updateOrderAfterStripe(order.id, {
    order_code: order.order_code,
    payment_status: "Pending",
    status: "Pending",
    stripe_session_id: session.id,
    note: "Waiting for Stripe payment confirmation.",
  });

  res.redirect(session.url);
}

async function stripeSuccess(req, res) {
  if (!stripe) {
    req.session.error = "Stripe is not configured.";
    return res.redirect("/checkout");
  }

  const sessionId = req.query.session_id;
  const orderCode = req.query.orderCode;
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const order = await orderModel.getOrderByCode(orderCode);

  if (order && session.payment_status === "paid" && order.payment_status !== "Paid") {
    await orderModel.updateOrderAfterStripe(order.id, {
      order_code: order.order_code,
      payment_status: "Paid",
      status: "Confirmed",
      stripe_session_id: session.id,
      note: "Visa payment confirmed by Stripe.",
    });
    await cartModel.clearCart(order.user_id);
  }

  res.redirect(`/checkout/confirmation/${orderCode}`);
}

async function stripeCancel(req, res) {
  const order = await orderModel.getOrderByCode(req.query.orderCode);
  res.render("pages/checkout-cancel", {
    title: "Payment Cancelled",
    order,
  });
}

async function confirmationPage(req, res) {
  const order = await orderModel.getOrderByCode(req.params.orderCode);

  if (!order) {
    req.session.error = "Order not found.";
    return res.redirect("/track-order");
  }

  res.render("pages/order-confirmation", {
    title: "Order Confirmation",
    order,
  });
}

module.exports = {
  checkoutPage,
  placeOrder,
  stripeSuccess,
  stripeCancel,
  confirmationPage,
};
