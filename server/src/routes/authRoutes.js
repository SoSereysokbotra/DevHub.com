const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth/authController");
const { authenticateToken } = require("../middlewares/auth/authMiddleware");
const {
  emailRateLimiter,
  loginRateLimiter,
} = require("../middlewares/rateLimitMiddleware");
const {
  validateRegistration,
  validateLogin,
  validateEmailVerification,
  validatePasswordReset,
  validateForgotPassword, // Import the new validation
  validateRequest,
} = require("../middlewares/validation/validationMiddleware");

router.post(
  "/register",
  validateRegistration,
  validateRequest,
  authController.register
);

router.post(
  "/verify-email",
  emailRateLimiter,
  validateEmailVerification,
  validateRequest,
  authController.verifyEmail
);

router.post(
  "/login",
  loginRateLimiter,
  validateLogin,
  validateRequest,
  authController.login
);

router.post(
  "/forgot-password",
  emailRateLimiter,
  validateForgotPassword, // Use the new validation
  validateRequest,
  authController.forgotPassword
);

router.post(
  "/reset-password",
  validatePasswordReset, // This validates email, code, newPassword, confirmPassword
  validateRequest,
  authController.resetPassword
);

router.post("/refresh", authController.refreshToken);

// Protected routes
router.use(authenticateToken);

router.get("/me", authController.getCurrentUser);
router.post("/logout", authController.logout);

module.exports = router;
