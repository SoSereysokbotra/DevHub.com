const { verifyAccessToken } = require("../utils/tokenUtils");
const authenticateToken = (req, res, next) => {
  // Check cookies first, then Authorization header
  const token =
    req.cookies.accessToken ||
    (req.headers["authorization"] &&
      req.headers["authorization"].split(" ")[1]);

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin,
};
