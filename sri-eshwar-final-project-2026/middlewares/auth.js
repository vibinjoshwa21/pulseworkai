const jwt = require("jsonwebtoken");
const User = require("../models/user");
exports.auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : null;
    const token = req.cookies.pulseworks_token || bearerToken;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
    }
    const p = jwt.verify(token, process.env.JWT_SECRET);
    if (!p) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
    }
    const user = await User.findById(p.id).select("-password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "No user found",
      });
    }
    if (user.status === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked",
      });
    }
    req.user = user;
    next();
  } catch (err) {
    console.log("=>(HELLO)<=", err);
    return res.status(401).json({
      success: false,
      message: err.message,
    });
  }
};

exports.authAdmin = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(401).json({
        success: false,
        message: "This route is only for admin users",
      });
    }
    next();
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.authUsers = async (req, res, next) => {
  try {
    if (req.user.role !== "user") {
      return res.status(401).json({
        success: false,
        message: "This route is only for users",
      });
    }
    next();
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};
