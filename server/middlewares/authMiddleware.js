const { verifyAccessToken } = require("../utils/tokenUtils");

const authenticateToken = (req, res, next) => {
  // Enhanced token extraction with debugging
  const token =
    req.cookies?.accessToken ||
    req.headers["authorization"]?.split(" ")[1] ||
    req.body?.token;

  if (!token) {
    console.error("No token found in request:", {
      cookies: req.cookies,
      headers: req.headers,
      body: req.body,
    });
    return res.status(401).json({
      success: false,
      error: "Authentication required",
      message: "Access token not provided",
    });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    console.log(`Authenticated user: ${decoded.userId} (${decoded.role})`);
    next();
  } catch (error) {
    console.error("Token verification failed:", error.message);
    return res.status(403).json({
      success: false,
      error: "Authentication failed",
      message: "Invalid or expired token",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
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
