// server/middlewares/authMiddleware.js
const { verifyAccessToken } = require("../utils/tokenUtils");

const authenticateToken = (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.headers["authorization"]?.split(" ")[1] ||
    req.body?.token;

  if (!token) {
    console.error("No token found in request");
    return res.status(401).json({
      success: false,
      error: "Authentication required",
      message: "Access token not provided",
    });
  }

  try {
    const decoded = verifyAccessToken(token);

    // DEBUG: Log the full decoded token
    console.log("Decoded token:", decoded);

    // FIX: The token contains { userId, role } directly
    if (!decoded.userId) {
      console.error("userId not found in decoded token:", decoded);
      return res.status(401).json({
        success: false,
        error: "Invalid token structure",
        message: "User ID not found in token",
      });
    }

    // Set consistent user object - userId is directly in decoded token
    req.user = {
      userId: decoded.userId,
      role: decoded.role || "user",
    };

    console.log(`Authenticated user: ${req.user.userId} (${req.user.role})`);
    next();
  } catch (error) {
    console.error("Token verification failed:", error.message);
    return res.status(403).json({
      success: false,
      error: "Authentication failed",
      message: "Invalid or expired token",
    });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    console.error("Admin access denied for user:", req.user);
    return res.status(403).json({
      success: false,
      error: "Forbidden",
      message: "Administrator privileges required",
    });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin,
};
