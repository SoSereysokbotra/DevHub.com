document.addEventListener("DOMContentLoaded", function () {
  // DOM Elements
  const form = document.getElementById("community-form");
  const nameInput = document.getElementById("community-name");
  const descriptionInput = document.getElementById("community-description");
  const tagsInput = document.getElementById("community-tags");
  const tagsDisplay = document.getElementById("tags-display");
  const tagsSuggestions = document.getElementById("tags-suggestions");
  const imageInput = document.getElementById("community-image");
  const imagePreview = document.getElementById("image-preview");
  const uploadBtn = document.querySelector(".upload-btn");
  const cancelBtn = document.getElementById("cancel-btn");
  const createBtn = document.querySelector(".create-btn");

  // Popular tags suggestions
  const popularTags = [
    "javascript",
    "python",
    "react",
    "vue",
    "angular",
    "node",
    "express",
    "django",
    "flask",
    "ai",
    "machine-learning",
    "data-science",
    "devops",
    "docker",
    "kubernetes",
    "frontend",
    "backend",
    "fullstack",
    "ui",
    "ux",
    "design",
    "mobile",
    "android",
    "ios",
  ];

  // Current tags array
  let currentTags = [];

  // Handle image upload preview
  uploadBtn.addEventListener("click", () => imageInput.click());

  imageInput.addEventListener("change", function (e) {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onload = function (event) {
        imagePreview.innerHTML = "";
        const img = document.createElement("img");
        img.src = event.target.result;
        img.classList.add("preview-image");
        imagePreview.appendChild(img);

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";
        removeBtn.classList.add("remove-image-btn");
        removeBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          imageInput.value = "";
          resetImagePreview();
        });
        imagePreview.appendChild(removeBtn);
      };

      reader.readAsDataURL(file);
    }
  });

  function resetImagePreview() {
    imagePreview.innerHTML = `
      <i class="fas fa-image"></i>
      <p>Upload an image (Recommended: 500x500px)</p>
    `;
  }

  // Handle tags input
  tagsInput.addEventListener("input", function () {
    const input = tagsInput.value.trim();

    if (input.includes(",")) {
      addTag(input.replace(",", "").trim());
      tagsInput.value = "";
      showTagSuggestions("");
    } else if (input.length > 1) {
      showTagSuggestions(input);
    } else {
      hideTagSuggestions();
    }
  });

  tagsInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && tagsInput.value.trim()) {
      e.preventDefault();
      addTag(tagsInput.value.trim());
      tagsInput.value = "";
      hideTagSuggestions();
    }
  });

  // Show tag suggestions
  function showTagSuggestions(query) {
    const filteredTags = popularTags.filter(
      (tag) => tag.includes(query.toLowerCase()) && !currentTags.includes(tag)
    );

    if (filteredTags.length > 0) {
      tagsSuggestions.innerHTML = "";
      filteredTags.forEach((tag) => {
        const suggestion = document.createElement("div");
        suggestion.classList.add("tag-suggestion");
        suggestion.textContent = tag;
        suggestion.addEventListener("click", () => {
          addTag(tag);
          tagsInput.value = "";
          hideTagSuggestions();
        });
        tagsSuggestions.appendChild(suggestion);
      });
      tagsSuggestions.style.display = "block";
    } else {
      hideTagSuggestions();
    }
  }

  function hideTagSuggestions() {
    tagsSuggestions.innerHTML = "";
    tagsSuggestions.style.display = "none";
  }

  function addTag(tag) {
    if (tag && !currentTags.includes(tag) && currentTags.length < 5) {
      currentTags.push(tag);
      renderTags();
    }
  }

  function removeTag(tag) {
    currentTags = currentTags.filter((t) => t !== tag);
    renderTags();
  }

  function renderTags() {
    tagsDisplay.innerHTML = "";
    currentTags.forEach((tag) => {
      const tagElement = document.createElement("span");
      tagElement.classList.add("tag");
      tagElement.innerHTML = `${tag} <i class="fas fa-times"></i>`;
      tagElement
        .querySelector("i")
        .addEventListener("click", () => removeTag(tag));
      tagsDisplay.appendChild(tagElement);
    });
  }

  // Form submission
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Disable button during submission
    createBtn.disabled = true;
    createBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating...';

    // Validate form
    if (nameInput.value.trim().length < 3) {
      alert("Community name must be at least 3 characters");
      createBtn.disabled = false;
      createBtn.textContent = "Create Community";
      return;
    }

    if (descriptionInput.value.trim().length < 50) {
      alert("Description must be at least 50 characters");
      createBtn.disabled = false;
      createBtn.textContent = "Create Community";
      return;
    }

    if (currentTags.length === 0) {
      alert("Please add at least one tag");
      createBtn.disabled = false;
      createBtn.textContent = "Create Community";
      return;
    }

    const selectedType = document.querySelector(
      'input[name="community-type"]:checked'
    ).value;

    try {
      const formData = new FormData();
      formData.append("name", nameInput.value.trim());
      formData.append("description", descriptionInput.value.trim());
      formData.append("tags", JSON.stringify(currentTags));
      formData.append("type", selectedType);
      if (imageInput.files[0]) {
        formData.append("image", imageInput.files[0]);
      }

      const response = await fetch("http://localhost:5000/api/communities", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Server responded with status ${response.status}`
        );
      }

      const data = await response.json();
      console.log("Community created:", data);

      // Redirect to dashboard with success message
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Error creating community:", error);
      alert(`Error: ${error.message}`);
      createBtn.disabled = false;
      createBtn.textContent = "Create Community";
    }
  });

  // Cancel button
  cancelBtn.addEventListener("click", function (e) {
    e.preventDefault();
    if (
      confirm(
        "Are you sure you want to cancel? Your changes will not be saved."
      )
    ) {
      window.location.href = "../../html/Dashboard.html";
    }
  });
});
