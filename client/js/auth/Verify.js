document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const email = urlParams.get("email");
  const form = document.querySelector("form");
  const inputs = document.querySelectorAll(".verification-input");

  // Auto-focus and move between inputs
  inputs.forEach((input, index) => {
    input.addEventListener("input", () => {
      if (input.value.length === 1 && index < inputs.length - 1) {
        inputs[index + 1].focus();
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && input.value.length === 0 && index > 0) {
        inputs[index - 1].focus();
      }
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const code = Array.from(inputs)
      .map((input) => input.value)
      .join("");

    if (code.length !== 6) {
      alert("Please enter a 6-digit code");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/verify-email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, code }),
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Verification failed");
        return;
      }
      window.location.href = "/components/auth/login.html?verified=true";
    } catch (error) {
      console.error("Error:", error);
      alert(error.message || "An error occurred during verification");
    }
  });

  // Resend code functionality
});
