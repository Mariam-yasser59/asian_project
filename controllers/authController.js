const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");
const adminModel = require("../models/adminModel");
const { signUserToken, signAdminToken } = require("../middleware/auth");

function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24 * 7,
  };
}

async function signup(req, res) {
  const { full_name, email, password } = req.body;
  const existingUser = await userModel.getUserByEmail(email);

  if (existingUser) {
    req.session.error = "An account with this email already exists.";
    return res.redirect("/signup");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await userModel.createUser({ full_name, email, password: hashedPassword });
  const token = signUserToken({ id: result.insertId, email });

  res.cookie("user_token", token, authCookieOptions());
  req.session.message = "Welcome to Asian Beauty House.";
  res.redirect("/");
}

async function signin(req, res) {
  const { email, password } = req.body;
  const user = await userModel.getUserByEmail(email);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    req.session.error = "Invalid email or password.";
    return res.redirect("/signin");
  }

  const token = signUserToken(user);
  res.cookie("user_token", token, authCookieOptions());
  req.session.message = "You are now signed in.";
  res.redirect("/");
}

async function adminLogin(req, res) {
  const { email, password } = req.body;
  const admin = await adminModel.getAdminByEmail(email);

  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    req.session.error = "Invalid admin credentials.";
    return res.redirect("/admin/login");
  }

  const token = signAdminToken(admin);
  res.cookie("admin_token", token, authCookieOptions());
  req.session.message = `Welcome back, ${admin.full_name}.`;
  res.redirect("/admin/dashboard");
}

async function logout(req, res) {
  res.clearCookie("user_token");
  res.clearCookie("admin_token");
  req.session.destroy(() => {
    res.redirect("/");
  });
}

module.exports = {
  signup,
  signin,
  adminLogin,
  logout,
};
