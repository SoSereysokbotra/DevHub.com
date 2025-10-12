const authService = require("../../services/auth/authService");
const User = require("../../models/User");
const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (error.message === "Email already in use") {
      return res.status(400).json({
        error: "EmailExists",
        message: "This email is already registered",
      });
    }
    next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        error: "MissingFields",
        message: "Email and verification code are required",
      });
    }

    const result = await authService.verifyEmail(email, code);
    res.status(200).json(result);
  } catch (error) {
    console.error("Email verification error:", error);

    if (error.message === "Invalid or expired verification code") {
      return res.status(400).json({
        error: "InvalidCode",
        message: error.message,
      });
    }

    if (error.message === "User not found or already verified") {
      return res.status(400).json({
        error: "VerificationError",
        message: error.message,
      });
    }

    res.status(500).json({
      error: "VerificationFailed",
      message: "Email verification failed. Please try again.",
    });
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser(email, password);

    // Set cookies with proper attributes
    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
      domain: process.env.COOKIE_DOMAIN || "localhost",
    });

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "development",
      sameSite: "none",
      maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
    });

    res.status(200).json({
      user: result.user,
      message: "Logged in successfully",
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    console.log("🔧 CONTROLLER: Forgot password request for:", email);

    const result = await authService.requestPasswordReset(email);

    res.json(result);
  } catch (error) {
    console.error("❌ CONTROLLER: Forgot password error:", error.message);

    if (error.message === "No verified user found with this email address") {
      return res.status(404).json({
        success: false,
        error: "UserNotFound",
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: "ServerError",
      message: error.message || "Failed to process password reset request",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword, confirmPassword } = req.body;

    console.log(
      "🔧 CONTROLLER: Reset password request for:",
      email,
      "code:",
      code
    );

    const result = await authService.resetPassword(
      email,
      code,
      newPassword,
      confirmPassword
    );

    res.json(result);
  } catch (error) {
    console.error("❌ CONTROLLER: Reset password error:", error.message);

    if (error.message === "Invalid or expired verification code") {
      return res.status(400).json({
        success: false,
        error: "InvalidCode",
        message: error.message,
      });
    }

    if (error.message === "Passwords do not match") {
      return res.status(400).json({
        success: false,
        error: "PasswordMismatch",
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: "ServerError",
      message: error.message || "Failed to reset password",
    });
  }
};
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refreshAccessToken(refreshToken);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    // Clear cookies
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    const userWithFullName = {
      ...user.toObject(),
      fullName: `${user.firstName} ${user.lastName}`,
    };

    res.status(200).json(userWithFullName);
  } catch (error) {
    next(error);
  }
};

// Add these new controller methods
const verifyResetCode = async (req, res, next) => {
  try {
    const { email, code } = req.body;
    const result = await authService.verifyResetCode(email, code);

    // Set reset token cookie
    res.cookie("resetToken", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.status(200).json(result);
  } catch (error) {
    if (error.message === "Invalid or expired verification code") {
      return res.status(400).json({
        error: "InvalidCode",
        message: "The verification code is invalid or has expired",
      });
    }
    if (error.message === "User not found") {
      return res.status(404).json({
        error: "UserNotFound",
        message: "No user found with this email address",
      });
    }
    next(error);
  }
};

const setNewPassword = async (req, res, next) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;
    const resetToken = req.cookies.resetToken;

    if (!resetToken) {
      return res.status(400).json({
        error: "MissingToken",
        message: "Reset token is missing. Please start the process again.",
      });
    }

    const result = await authService.setNewPassword(
      email,
      resetToken,
      newPassword,
      confirmPassword
    );

    // Clear reset token cookie
    res.clearCookie("resetToken");

    res.status(200).json(result);
  } catch (error) {
    if (error.message === "Invalid reset token") {
      return res.status(400).json({
        error: "InvalidToken",
        message: "Reset token is invalid or expired",
      });
    }
    if (error.message === "Passwords do not match") {
      return res.status(400).json({
        error: "PasswordMismatch",
        message: "New password and confirmation password do not match",
      });
    }
    if (error.message === "User not found") {
      return res.status(404).json({
        error: "UserNotFound",
        message: "No user found with this email address",
      });
    }
    next(error);
  }
};

// Update the exports
module.exports = {
  register,
  verifyEmail,
  login,
  forgotPassword,
  verifyResetCode,
  setNewPassword,
  resetPassword, // Keep old one for backward compatibility if needed
  refreshToken,
  logout,
  getCurrentUser,
};
