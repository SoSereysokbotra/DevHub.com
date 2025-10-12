const {
  createVerificationRecord,
} = require("../../utils/helpers/verificationCodes");
const { sendEmail } = require("../../config/email");
const {
  verificationEmailTemplate,
  passwordResetEmailTemplate,
} = require("../email/emailTemplates/emailTemplates");

const sendVerificationEmail = async (email) => {
  const code = await createVerificationRecord(email, "email_verification");
  const subject = "Verify Your Email - KIT Japanese Club";
  const html = verificationEmailTemplate(code);
  await sendEmail(email, subject, html);
};

const sendPasswordResetEmail = async (email, resetCode) => {
  try {
    console.log("📧 Sending password reset email to:", email);
    console.log("📧 Reset code to send:", resetCode); // Debug log

    const subject = "Password Reset - KIT Japanese Club";
    const html = passwordResetEmailTemplate(resetCode); // Make sure this uses the resetCode parameter

    await sendEmail(email, subject, html);
    console.log("✅ Password reset email sent successfully to:", email);

    return true;
  } catch (error) {
    console.error("❌ Error sending password reset email:", error);
    throw error;
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
};
