document.addEventListener("DOMContentLoaded", () => {
  const resetForm = document.getElementById("resetPasswordForm");
  const emailInput = document.getElementById("email");

  // Get email from localStorage
  const email = localStorage.getItem("resetEmail");
  if (!email) {
    alert("No email found for password reset. Please start the process again.");
    window.location.href = "ForgotPassword.html";
    return;
  }
  emailInput.value = email;

  resetForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = document.getElementById("verification-code").value.trim();
    const newPassword = document.getElementById("new-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    // Additional client-side validation
    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    if (code.length !== 6 || !/^\d+$/.test(code)) {
      alert("Please enter a valid 6-digit verification code");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            code,
            newPassword,
            confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (data.error === "InvalidCode") {
          alert("The verification code is invalid or has expired");
        } else if (data.error === "PasswordMismatch") {
          alert("New password and confirmation password do not match");
        } else if (data.error === "UserNotFound") {
          alert("No user found with this email address");
        } else if (data.message) {
          alert(data.message); // Show specific error message
        } else {
          alert("Password reset failed");
        }
        return;
      }

      alert(
        "Password reset successfully! You can now login with your new password."
      );
      localStorage.removeItem("resetEmail");
      window.location.href = "Login.html";
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred during password reset");
    }
  });
});
