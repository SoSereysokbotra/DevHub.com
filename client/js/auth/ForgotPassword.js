document.addEventListener("DOMContentLoaded", () => {
  const forgotForm = document.getElementById("forgotPasswordForm");

  forgotForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (data.error === "UserNotFound") {
          alert("No verified user found with this email address");
        } else if (data.message) {
          alert(data.message); // Show the specific error message from server
        } else {
          alert("Failed to send password reset code");
        }
        return;
      }

      alert("Password reset code sent successfully! Please check your email.");

      // Store email in localStorage and redirect to reset page
      localStorage.setItem("resetEmail", email);
      window.location.href = "/components/auth/ResetPassword.html";
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred while sending password reset code");
    }
  });
});
