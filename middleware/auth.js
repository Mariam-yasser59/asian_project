const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");
const adminModel = require("../models/adminModel");

function signUserToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      type: "user",
    },
    process.env.JWT_USER_SECRET || "change_this_user_jwt_secret",
    { expiresIn: "7d" }
  );
}

function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      email: admin.email,
      role: admin.role,
      type: "admin",
    },
    process.env.JWT_ADMIN_SECRET || "change_this_admin_jwt_secret",
    { expiresIn: "7d" }
  );
}

async function attachAuthContext(req, res, next) {
  req.user = null;
  req.admin = null;

  const userToken = req.cookies?.user_token;
  const adminToken = req.cookies?.admin_token;

  try {
    if (userToken) {
      const decoded = jwt.verify(
        userToken,
        process.env.JWT_USER_SECRET || "change_this_user_jwt_secret"
      );
      req.user = await userModel.getUserById(decoded.id);
      if (!req.user) {
        res.clearCookie("user_token");
      }
    }
  } catch (error) {
    res.clearCookie("user_token");
  }

  try {
    if (adminToken) {
      const decoded = jwt.verify(
        adminToken,
        process.env.JWT_ADMIN_SECRET || "change_this_admin_jwt_secret"
      );
      req.admin = await adminModel.getAdminById(decoded.id);
      if (!req.admin) {
        res.clearCookie("admin_token");
      }
    }
  } catch (error) {
    res.clearCookie("admin_token");
  }

  res.locals.currentUser = req.user || null;
  res.locals.currentAdmin = req.admin || null;
  next();
}

function ensureUser(req, res, next) {
  if (!req.user) {
    req.session.error = "Please sign in to continue.";
    return res.redirect("/signin");
  }
  next();
}

function ensureAdmin(req, res, next) {
  if (!req.admin) {
    req.session.error = "Admin access required.";
    return res.redirect("/admin/login");
  }
  next();
}

function authorizeAdminRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin) {
      req.session.error = "Admin access required.";
      return res.redirect("/admin/login");
    }

    if (!allowedRoles.includes(req.admin.role)) {
      req.session.error = "You do not have permission to perform this action.";
      return res.redirect("/admin/dashboard");
    }

    next();
  };
}

module.exports = {
  signUserToken,
  signAdminToken,
  attachAuthContext,
  ensureUser,
  ensureAdmin,
  authorizeAdminRoles,
};
