document.addEventListener("DOMContentLoaded", function () {
  fetch("http://localhost:5000/api/auth/me", {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((response) => {
      if (!response.ok) {
        window.location.href = "/login";
        throw new Error("Not authenticated");
      }
      return response.json();
    })
    .then((user) => {
      // Display user information in the sidebar
      const userNameElement = document.querySelector(".user-info .user-name");
      const userEmailElement = document.querySelector(".user-info .user-email");
      const userAvatar = document.querySelector(".user-avatar");

      // In the .then((user) => { ... }) section:
      if (userNameElement) {
        const displayName =
          user.fullName ||
          (user.firstName && user.lastName
            ? `${user.firstName} ${user.lastName}`
            : "User");
        userNameElement.textContent = displayName;
      }
      if (userEmailElement) {
        userEmailElement.textContent = user.email || "user@example.com";
      }
      if (userAvatar && user.avatar) {
        userAvatar.src = user.avatar;
      }

      // Add logout functionality
      const logoutOption = document.querySelector(".logout-option");
      if (logoutOption) {
        logoutOption.addEventListener("click", (e) => {
          e.preventDefault();
          fetch("http://localhost:5000/api/auth/logout", {
            method: "POST",
            credentials: "include",
          })
            .then(() => {
              window.location.href = "/login";
            })
            .catch((error) => {
              console.error("Logout failed:", error);
            });
        });
      }

      // Rest of your existing sidebar toggle code
      const menuToggle = document.getElementById("menu-toggle");
      const sidebar = document.getElementById("sidebar");
      const barsIcon = menuToggle.querySelector(".fa-bars");
      const xmarkIcon = menuToggle.querySelector(".fa-xmark");

      function toggleSidebar() {
        sidebar.classList.toggle("closed");
        barsIcon.classList.toggle("hidden");
        xmarkIcon.classList.toggle("hidden");
        localStorage.setItem(
          "sidebarState",
          sidebar.classList.contains("closed") ? "closed" : "open"
        );
      }

      menuToggle.addEventListener("click", toggleSidebar);

      // Initialize state
      const sidebarState = localStorage.getItem("sidebarState");
      if (sidebarState === "closed") {
        sidebar.classList.add("closed");
        barsIcon.classList.add("hidden");
        xmarkIcon.classList.remove("hidden");
      } else {
        sidebar.classList.remove("closed");
        barsIcon.classList.remove("hidden");
        xmarkIcon.classList.add("hidden");
      }
    })
    .catch((error) => {
      console.error("Authentication check failed:", error);
      window.location.href = "/login";
    });
});
