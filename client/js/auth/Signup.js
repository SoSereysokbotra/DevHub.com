document.addEventListener("DOMContentLoaded", () => {
  const signupForm = document.querySelector("form");

  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    console.log("=== SIGNUP FORM SUBMITTED ===");

    const firstName = document.getElementById("signup-firstname").value;
    const lastName = document.getElementById("signup-lastname").value;
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById("signup-confirm").value;

    console.log("Form values:", { firstName, lastName, email });

    // Basic validation
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (!firstName || !lastName || !email || !password) {
      alert("Please fill in all fields");
      return;
    }

    try {
      console.log(
        "Sending request to: http://localhost:5000/api/auth/register"
      );

      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
          confirmPassword,
        }),
        credentials: "include",
      });

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );

      const responseText = await response.text();
      console.log("Raw response:", responseText);

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse JSON response:", parseError);
        throw new Error("Invalid response from server");
      }

      if (!response.ok) {
        console.error("Error response data:", data);
        throw new Error(
          data.message || `Registration failed with status: ${response.status}`
        );
      }

      console.log("Success! Response data:", data);

      // Redirect to verify email page
      const redirectUrl = `/components/auth/verify-email.html?email=${encodeURIComponent(
        email
      )}`;
      console.log("Redirecting to:", redirectUrl);
      window.location.href = redirectUrl;
    } catch (error) {
      console.error("Error details:", error);
      alert(
        error.message ||
          "An error occurred during registration. Check console for details."
      );
    }
  });
});
