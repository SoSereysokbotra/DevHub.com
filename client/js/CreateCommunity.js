document.addEventListener("DOMContentLoaded", function () {
  // Form elements
  const form = document.getElementById("community-form");
  const nameInput = document.getElementById("community-name");
  const descriptionInput = document.getElementById("community-description");
  const tagsInput = document.getElementById("community-tags");
  const tagsDisplay = document.getElementById("tags-display");
  const tagsSuggestions = document.getElementById("tags-suggestions");
  const imageInput = document.getElementById("community-image");
  const imagePreview = document.getElementById("image-preview");
  const uploadBtn = document.querySelector(".upload-btn");
  const cancelBtn = document.querySelector(".cancel-btn");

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
        // Clear previous content
        imagePreview.innerHTML = "";

        // Create and append image
        const img = document.createElement("img");
        img.src = event.target.result;
        imagePreview.appendChild(img);
      };

      reader.readAsDataURL(file);
    }
  });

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
        suggestion.className = "tag-suggestion";
        suggestion.textContent = tag;
        suggestion.addEventListener("click", () => {
          addTag(tag);
          tagsInput.value = "";
          hideTagSuggestions();
        });
        tagsSuggestions.appendChild(suggestion);
      });

      tagsSuggestions.classList.add("active");
    } else {
      hideTagSuggestions();
    }
  }

  // Hide tag suggestions
  function hideTagSuggestions() {
    tagsSuggestions.classList.remove("active");
  }

  // Add a new tag
  function addTag(tag) {
    if (currentTags.length >= 5) {
      alert("Maximum 5 tags allowed");
      return;
    }

    if (!currentTags.includes(tag)) {
      currentTags.push(tag);
      renderTags();
    }
  }

  // Remove a tag
  function removeTag(tag) {
    currentTags = currentTags.filter((t) => t !== tag);
    renderTags();
  }

  // Render tags display
  function renderTags() {
    tagsDisplay.innerHTML = "";

    currentTags.forEach((tag) => {
      const tagElement = document.createElement("div");
      tagElement.className = "tag";
      tagElement.innerHTML = `
        ${tag}
        <span class="tag-remove">&times;</span>
      `;

      tagElement
        .querySelector(".tag-remove")
        .addEventListener("click", () => removeTag(tag));
      tagsDisplay.appendChild(tagElement);
    });
  }

  // Form submission
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Validate form
    if (nameInput.value.trim().length < 3) {
      alert("Community name must be at least 3 characters");
      return;
    }

    if (descriptionInput.value.trim().length < 50) {
      alert("Description must be at least 50 characters");
      return;
    }

    if (currentTags.length === 0) {
      alert("Please add at least one tag");
      return;
    }

    // Here you would typically send the data to your backend
    const formData = {
      name: nameInput.value.trim(),
      description: descriptionInput.value.trim(),
      type: document.querySelector('input[name="community-type"]:checked')
        .value,
      tags: currentTags,
      image: imageInput.files.length > 0 ? imageInput.files[0] : null,
    };

    console.log("Form data:", formData);

    // Simulate successful submission
    alert("Community created successfully!");
    form.reset();
    currentTags = [];
    renderTags();
    imagePreview.innerHTML = `
      <i class="fas fa-image"></i>
      <p>Upload an image (Recommended: 500x500px)</p>
    `;
    alert("Community created successfully!");
    window.location.href = "Dashboard.html";
  });

  // Cancel button
  cancelBtn.addEventListener("click", function () {
    if (
      confirm(
        "Are you sure you want to cancel? Your changes will not be saved."
      )
    ) {
      window.location.href = "Dashboard.html";
    }
  });
});
