const Verification = require("../../models/Verification");

const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const createVerificationRecord = async (email, type) => {
  if (!email || !type) {
    throw new Error("Email and type are required");
  }

  try {
    // Clean up any existing records first
    await Verification.deleteMany({ email, type });

    const code = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 5 minutes

    const record = await Verification.create({
      email,
      code,
      type,
      expiresAt,
    });

    console.log(`Created verification record for ${email} (${type})`);
    return code;
  } catch (error) {
    console.error("Error creating verification record:", error);
    throw new Error("Failed to create verification record");
  }
};

const verifyCode = async (email, code, type) => {
  if (!email || !code || !type) {
    throw new Error("Email, code and type are required");
  }

  try {
    console.log(`Verifying ${type} code for ${email}`);

    const record = await Verification.findOneAndDelete({
      email,
      code,
      type,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      // Check if code exists but expired
      const expiredRecord = await Verification.findOne({
        email,
        code,
        type,
      });

      if (expiredRecord) {
        console.log(`Expired ${type} code attempt for ${email}`);
        await Verification.deleteOne({ _id: expiredRecord._id });
        throw new Error("Verification code has expired");
      }

      console.log(`Invalid ${type} code attempt for ${email}`);
      throw new Error("Invalid verification code");
    }

    console.log(`Successfully verified ${type} code for ${email}`);
    return true;
  } catch (error) {
    console.error("Verification failed:", error.message);
    throw error; // Re-throw for controller to handle
  }
};

const cleanupExpiredVerifications = async () => {
  try {
    const result = await Verification.deleteMany({
      expiresAt: { $lt: new Date() },
    });
    console.log(`Cleaned up ${result.deletedCount} expired verifications`);
    return result.deletedCount;
  } catch (error) {
    console.error("Error cleaning up verifications:", error);
    return 0;
  }
};

module.exports = {
  generateVerificationCode,
  createVerificationRecord,
  verifyCode,
  cleanupExpiredVerifications,
};
