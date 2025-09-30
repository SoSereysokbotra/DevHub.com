document.addEventListener("DOMContentLoaded", function () {
  // Load initial dashboard content
  loadDashboardContent();

  // Sidebar toggle functionality
  const menuToggle = document.getElementById("menu-toggle");
  const sidebar = document.getElementById("sidebar");

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function () {
      sidebar.classList.toggle("closed");
    });
  }

  // Check authentication
  checkAuth();
});

function loadDashboardContent() {
  const pageContent = document.getElementById("page-content");

  if (!pageContent) return;

  // Use template for dashboard content
  const template = document.getElementById("dashboard-template");
  if (template) {
    pageContent.innerHTML = template.innerHTML;
  }

  // Add event listeners
  const createBtn = document.getElementById("create-community-btn");
  if (createBtn) {
    createBtn.addEventListener("click", function () {
      window.location.href = "/html/community/CreateCommunity.html";
    });
  }

  const joinMoreBtn = document.querySelector(".join-more");
  if (joinMoreBtn) {
    joinMoreBtn.addEventListener("click", function () {
      alert("Feature coming soon: Browse and join more communities!");
    });
  }

  // Load user communities
  loadUserCommunities();
}

function checkAuth() {
  fetch("http://localhost:5000/api/auth/me", {
    credentials: "include",
  })
    .then((response) => {
      if (!response.ok) {
        window.location.href = "/html/components/auth/Login.html";
        throw new Error("Not authenticated");
      }
      return response.json();
    })
    .then((user) => {
      updateUserInfo(user);
      loadSidebarGroups();
    })
    .catch((error) => {
      console.error("Authentication check failed:", error);
      window.location.href = "/html/components/auth/Login.html";
    });
}

function updateUserInfo(user) {
  const userNameElement = document.querySelector(".user-info .user-name");
  const userEmailElement = document.querySelector(".user-info .user-email");
  const userAvatar = document.querySelector(".user-avatar");

  if (userNameElement) {
    userNameElement.textContent =
      user.fullName || `${user.firstName} ${user.lastName}` || "User";
  }
  if (userEmailElement) {
    userEmailElement.textContent = user.email || "user@example.com";
  }
  if (userAvatar && user.avatar) {
    userAvatar.src = user.avatar;
  }
}

function loadUserCommunities() {
  const container = document.getElementById("community-cards");

  if (container) {
    container.innerHTML = `
      <div class="loading-communities">
        <i class="fas fa-spinner fa-spin"></i>
        <p>Loading your communities...</p>
      </div>
    `;
  }

  fetch("http://localhost:5000/api/communities/user/communities", {
    credentials: "include",
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      renderCommunities(data.communities || []);
    })
    .catch((error) => {
      console.error("Error loading communities:", error);
      renderCommunitiesError();
    });
}

function renderCommunities(communities) {
  const container = document.getElementById("community-cards");
  if (!container) return;

  if (!communities || communities.length === 0) {
    const template = document.getElementById("empty-communities-template");
    if (template) {
      container.innerHTML = template.innerHTML;
    }

    const createFirstBtn = document.getElementById("create-first-community");
    if (createFirstBtn) {
      createFirstBtn.addEventListener("click", function () {
        window.location.href = "/html/community/CreateCommunity.html";
      });
    }
    return;
  }

  container.innerHTML = "";

  communities.forEach((community) => {
    const template = document.getElementById("community-card-template");
    if (template) {
      const card = template.content.cloneNode(true);
      const communityCard = card.querySelector(".community-card");

      // Populate card data
      communityCard.setAttribute("data-community-id", community._id);

      // Set image or placeholder
      const imagePlaceholder = communityCard.querySelector(
        ".community-image-placeholder"
      );
      if (community.imageUrl) {
        const img = document.createElement("img");
        img.src = community.imageUrl;
        img.alt = community.name;
        img.className = "community-image";
        imagePlaceholder.parentNode.replaceChild(img, imagePlaceholder);
      }

      // Set other data
      communityCard.querySelector(".community-name").textContent =
        community.name;
      const typeElement = communityCard.querySelector(".community-type");
      typeElement.textContent = community.type;
      typeElement.className = `community-type ${community.type}`;

      communityCard.querySelector(".badge").textContent = `${
        community.newMessages || 0
      } new`;
      communityCard.querySelector(".community-description").textContent =
        community.description ||
        "A community for developers to share knowledge and collaborate.";

      // Set tags
      const tagsContainer = communityCard.querySelector(".tags");
      if (community.tags && community.tags.length > 0) {
        tagsContainer.innerHTML = community.tags
          .slice(0, 3)
          .map((tag) => `<span class="tag">#${tag}</span>`)
          .join("");

        if (community.tags.length > 3) {
          tagsContainer.innerHTML += `<span class="tag-more">+${
            community.tags.length - 3
          } more</span>`;
        }
      }

      // Set stats
      communityCard.querySelector(".post-count").textContent = `${
        community.postCount || 0
      } posts`;
      communityCard.querySelector(".member-count").textContent = `${
        community.memberCount || 0
      } members`;
      communityCard.querySelector(".created-date").textContent = formatDate(
        community.createdAt
      );

      // Set chat link
      const chatLink = communityCard.querySelector(".open-chat-btn");
      chatLink.href = `/html/community/CommunityChat.html?id=${
        community._id
      }&name=${encodeURIComponent(community.name)}&members=${
        community.memberCount || 0
      }`;

      // Set options button
      const optionsBtn = communityCard.querySelector(".community-options");
      optionsBtn.setAttribute("data-community-id", community._id);

      container.appendChild(card);
    }
  });

  // Add event listeners for community options
  const optionButtons = container.querySelectorAll(".community-options");
  optionButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const communityId = this.getAttribute("data-community-id");
      showCommunityOptions(communityId, this);
    });
  });

  // Add hover effects
  const communityCards = container.querySelectorAll(".community-card");
  communityCards.forEach((card) => {
    card.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-5px)";
    });

    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0)";
    });
  });
}

function renderCommunitiesError() {
  const container = document.getElementById("community-cards");
  if (!container) return;

  const template = document.getElementById("error-communities-template");
  if (template) {
    container.innerHTML = template.innerHTML;
  }

  const retryBtn = document.getElementById("retry-load-communities");
  if (retryBtn) {
    retryBtn.addEventListener("click", loadUserCommunities);
  }
}

function formatDate(dateString) {
  if (!dateString) return "Recently";

  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return "1 day ago";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}

function showCommunityOptions(communityId, button) {
  const existingDropdown = document.querySelector(".community-dropdown");
  if (existingDropdown) {
    existingDropdown.remove();
  }

  const dropdown = document.createElement("div");
  dropdown.className = "community-dropdown";

  dropdown.innerHTML = `
    <button class="dropdown-item" data-action="view">
      <i class="fas fa-eye"></i> View Details
    </button>
    <button class="dropdown-item" data-action="settings">
      <i class="fas fa-cog"></i> Settings
    </button>
    <button class="dropdown-item" data-action="leave" style="color: #e74c3c;">
      <i class="fas fa-sign-out-alt"></i> Leave Community
    </button>
  `;

  const rect = button.getBoundingClientRect();
  dropdown.style.top = `${rect.bottom + window.scrollY}px`;
  dropdown.style.left = `${rect.left + window.scrollX}px`;

  document.body.appendChild(dropdown);

  dropdown.querySelectorAll(".dropdown-item").forEach((item) => {
    item.addEventListener("click", function () {
      const action = this.getAttribute("data-action");
      handleCommunityAction(communityId, action);
      dropdown.remove();
    });
  });

  const closeDropdown = (e) => {
    if (!dropdown.contains(e.target) && e.target !== button) {
      dropdown.remove();
      document.removeEventListener("click", closeDropdown);
    }
  };

  setTimeout(() => {
    document.addEventListener("click", closeDropdown);
  }, 0);
}

function handleCommunityAction(communityId, action) {
  switch (action) {
    case "view":
      window.location.href = `/html/community/CommunityDetails.html?id=${communityId}`;
      break;
    case "settings":
      window.location.href = `/html/community/CommunitySettings.html?id=${communityId}`;
      break;
    case "leave":
      if (confirm("Are you sure you want to leave this community?")) {
        leaveCommunity(communityId);
      }
      break;
  }
}

function leaveCommunity(communityId) {
  console.log("Leaving community:", communityId);
  alert("Leave community functionality would be implemented here");
}

// Sidebar Groups Functions
function loadSidebarGroups() {
  fetch("http://localhost:5000/api/communities/user/communities", {
    credentials: "include",
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      renderSidebarGroups(data.communities || []);
    })
    .catch((error) => {
      console.error("Error loading sidebar groups:", error);
      const container = document.getElementById("my-groups");
      if (container) {
        container.innerHTML =
          '<p class="sidebar-error">Error loading groups</p>';
      }
    });
}

function renderSidebarGroups(communities) {
  const container = document.getElementById("my-groups");
  if (!container) return;

  if (!communities || communities.length === 0) {
    container.innerHTML = `
      <div class="sidebar-empty">
        <i class="fas fa-users"></i>
        <p>No groups yet</p>
        <a href="/html/community/CreateCommunity.html" class="create-sidebar-group">
          Create First Group
        </a>
      </div>
    `;
    return;
  }

  const displayCommunities = communities.slice(0, 5);

  container.innerHTML = displayCommunities
    .map(
      (community) => `
        <a href="/html/community/CommunityChat.html?id=${
          community._id
        }&name=${encodeURIComponent(community.name)}&members=${
        community.memberCount || 0
      }" class="sidebar-group">
          <i class="fas fa-users"></i>
          <span class="group-name">${community.name}</span>
          ${
            community.newMessages
              ? `<span class="message-badge">${community.newMessages}</span>`
              : ""
          }
        </a>
      `
    )
    .join("");

  if (communities.length > 5) {
    const viewAllLink = document.createElement("a");
    viewAllLink.href = "#";
    viewAllLink.className = "sidebar-group view-all";
    viewAllLink.innerHTML = `
      <i class="fas fa-ellipsis-h"></i>
      <span class="group-name">View All (${communities.length})</span>
    `;
    viewAllLink.addEventListener("click", function (e) {
      e.preventDefault();
      showAllGroupsModal(communities);
    });
    container.appendChild(viewAllLink);
  }

  const sidebarGroups = container.querySelectorAll(".sidebar-group");
  sidebarGroups.forEach((group) => {
    group.addEventListener("click", function (e) {
      console.log(
        "Navigating to community:",
        this.querySelector(".group-name").textContent
      );
    });
  });
}

function showAllGroupsModal(communities) {
  const modal = document.createElement("div");
  modal.className = "groups-modal";

  const modalContent = document.createElement("div");
  modalContent.className = "modal-content";

  modalContent.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h3 style="margin: 0;">All Your Communities (${communities.length})</h3>
      <button id="close-modal" style="background: none; border: none; font-size: 20px; cursor: pointer;">×</button>
    </div>
    <div class="modal-groups-list">
      ${communities
        .map(
          (community) => `
        <a href="/html/community/CommunityChat.html?id=${
          community._id
        }&name=${encodeURIComponent(community.name)}&members=${
            community.memberCount || 0
          }" 
           class="modal-group-item">
          <strong>${community.name}</strong>
          <br>
          <small style="color: #666;">${community.memberCount || 0} members • ${
            community.type
          }</small>
        </a>
      `
        )
        .join("")}
    </div>
  `;

  modal.appendChild(modalContent);
  document.body.appendChild(modal);

  const modalItems = modalContent.querySelectorAll(".modal-group-item");
  modalItems.forEach((item) => {
    item.addEventListener("mouseenter", function () {
      this.style.backgroundColor = "#f5f5f5";
    });
    item.addEventListener("mouseleave", function () {
      this.style.backgroundColor = "white";
    });
  });

  const closeModal = () => {
    document.body.removeChild(modal);
  };

  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      closeModal();
    }
  });

  const closeBtn = modalContent.querySelector("#close-modal");
  if (closeBtn) {
    closeBtn.addEventListener("click", closeModal);
  }
}
