// This can be used on any authenticated page to handle logout
document.addEventListener("DOMContentLoaded", () => {
  const logoutButton = document.getElementById("logout-button");

  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      try {
        const response = await fetch("http://localhost:5000/api/auth/logout", {
          method: "POST",
          credentials: "include",
        });

        if (response.ok) {
          window.location.href = "Login.html";
        } else {
          alert("Logout failed");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("An error occurred during logout");
      }
    });
  }

  // You can also add a function to check authentication status
  async function checkAuth() {
    try {
      const response = await fetch("http://localhost:5000/api/auth/me", {
        credentials: "include",
      });

      if (!response.ok) {
        // Redirect to login if not authenticated
        window.location.href = "Login.html";
      }
    } catch (error) {
      console.error("Error:", error);
      window.location.href = "Login.html";
    }
  }

  // Call checkAuth on protected pages
  // checkAuth();
});
