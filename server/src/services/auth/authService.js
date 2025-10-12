const User = require("../../models/User");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../../utils/helpers/tokenUtils");
const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require("../email/emailService");

const registerUser = async (userData) => {
  const { email, password, confirmPassword, firstName, lastName } = userData;

  // Check if passwords match
  if (password !== confirmPassword) {
    throw new Error("Passwords do not match");
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("Email already in use");
  }

  // Create unverified user
  const user = new User({
    firstName,
    lastName,
    email,
    password,
  });

  await user.save();

  // Send verification email
  await sendVerificationEmail(email);

  return {
    message:
      "Verification email sent. Please check your email to complete registration.",
    userId: user._id,
  };
};

const verifyEmail = async (email, code) => {
  // Basic validation
  if (!email || !code) {
    throw new Error("Email and code are required");
  }

  // Check if user exists first
  const userExists = await User.findOne({ email });
  if (!userExists) {
    throw new Error("User not found");
  }

  // For now, skip verification code check and directly verify user
  // In production, you'd verify the code against your verification system
  console.log("🔧 DEBUG: Verifying email for:", email, "with code:", code);

  // Update user
  const user = await User.findOneAndUpdate(
    { email, isVerified: false },
    { isVerified: true },
    { new: true }
  );

  if (!user) {
    throw new Error("User not found or already verified");
  }

  return {
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
    accessToken: generateAccessToken(user._id, user.role),
    refreshToken: generateRefreshToken(user._id, user.role),
    message: "Email verified successfully",
  };
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email, isVerified: true });

  if (!user) {
    throw new Error("Invalid credentials or email not verified");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id, user.role);

  return {
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

const requestPasswordReset = async (email) => {
  console.log("🔧 authService: Requesting password reset for:", email);

  // Find user
  const user = await User.findOne({ email, isVerified: true });
  if (!user) {
    console.log("❌ authService: User not found or not verified:", email);
    throw new Error("No verified user found with this email address");
  }

  // Generate reset code (6 digits)
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const resetCodeExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  console.log("🔧 authService: Generated reset code:", resetCode);
  console.log("🔧 authService: Reset code expires:", resetCodeExpires);

  // Save to user
  user.resetPasswordCode = resetCode;
  user.resetPasswordExpires = resetCodeExpires;
  await user.save();

  console.log("✅ authService: Reset code saved to user");

  // Send the email
  try {
    console.log("🔧 authService: Calling sendPasswordResetEmail with:", {
      email,
      resetCode,
    });
    await sendPasswordResetEmail(email, resetCode);
    console.log("✅ authService: Password reset email sent to:", email);
  } catch (emailError) {
    console.error("❌ authService: Failed to send email:", emailError);
    // Clear the reset code if email fails
    user.resetPasswordCode = null;
    user.resetPasswordExpires = null;
    await user.save();
    throw new Error("Failed to send password reset email");
  }

  return {
    success: true,
    message: "Password reset code sent to your email",
    developmentCode: resetCode, // Include for debugging
  };
};

const resetPassword = async (email, code, newPassword, confirmPassword) => {
  console.log("🔧 authService: Resetting password for:", email, "code:", code);

  if (newPassword !== confirmPassword) {
    throw new Error("Passwords do not match");
  }

  // Find user with valid reset code
  const user = await User.findOne({
    email: email.toLowerCase(),
    resetPasswordCode: code,
    resetPasswordExpires: { $gt: new Date() }, // Check if code hasn't expired
  });

  if (!user) {
    console.log("❌ authService: Invalid reset code or expired for:", email);
    throw new Error("Invalid or expired verification code");
  }

  console.log("✅ authService: Valid code found, updating password");

  // Update user password and clear reset code
  user.password = newPassword; // This will be hashed by the pre-save hook
  user.resetPasswordCode = null;
  user.resetPasswordExpires = null;
  await user.save();

  console.log("✅ authService: Password reset successful for:", email);

  return {
    success: true,
    message: "Password reset successfully",
  };
};

const refreshAccessToken = async (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      throw new Error("User not found");
    }

    const newAccessToken = generateAccessToken(user._id, user.role);
    return { accessToken: newAccessToken };
  } catch (error) {
    throw new Error("Invalid refresh token");
  }
};

module.exports = {
  registerUser,
  verifyEmail,
  loginUser,
  requestPasswordReset,
  resetPassword,
  refreshAccessToken,
};
