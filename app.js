require("dotenv").config();

const express = require("express");
const path = require("path");
const session = require("express-session");
const methodOverride = require("method-override");
const cookieParser = require("cookie-parser");

const pageRoutes = require("./routes/pageRoutes");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const checkoutRoutes = require("./routes/checkoutRoutes");
const adminRoutes = require("./routes/adminRoutes");
const searchRoutes = require("./routes/searchRoutes");
const trackingRoutes = require("./routes/trackingRoutes");
const siteContent = require("./config/siteContent");
const { setSecurityHeaders, createRateLimiter } = require("./middleware/security");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const { attachAuthContext } = require("./middleware/auth");

const app = express();
const START_PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(setSecurityHeaders);
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

app.use(
  createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 600,
    message: "Too many requests from this session. Please try again shortly.",
  })
);

app.use(
  session({
    name: "abh.sid",
    secret: process.env.SESSION_SECRET || "asian_beauty_house_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 30,
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
    },
  })
);

app.use(attachAuthContext);

app.use((req, res, next) => {
  res.locals.message = req.session.message || null;
  res.locals.error = req.session.error || null;
  res.locals.siteContent = siteContent;
  req.session.message = null;
  req.session.error = null;
  next();
});

app.use("/", pageRoutes);
app.use("/", authRoutes);
app.use("/", productRoutes);
app.use("/", cartRoutes);
app.use("/", checkoutRoutes);
app.use("/", adminRoutes);
app.use("/", searchRoutes);
app.use("/", trackingRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

function startServer(port) {
  const server = app
    .listen(port, () => {
      console.log(`Asian Beauty House running on http://localhost:${port}`);
    })
    .on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        const nextPort = port + 1;
        console.log(`Port ${port} is busy. Trying http://localhost:${nextPort} instead...`);
        startServer(nextPort);
        return;
      }

      throw error;
    });

  return server;
}

startServer(START_PORT);
