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
  const typeInputs = document.querySelectorAll('input[name="community-type"]'); // Updated for radios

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
          imagePreview.innerHTML = `
            <i class="fas fa-image"></i>
            <p>Upload an image (Recommended: 500x500px)</p>
          `;
        });
        imagePreview.appendChild(removeBtn);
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

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating...';

    // Validate form
    if (nameInput.value.trim().length < 3) {
      alert("Community name must be at least 3 characters");
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
      return;
    }

    if (descriptionInput.value.trim().length < 50) {
      alert("Description must be at least 50 characters");
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
      return;
    }

    if (currentTags.length === 0) {
      alert("Please add at least one tag");
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
      return;
    }

    let selectedType = "";
    for (const input of typeInputs) {
      if (input.checked) {
        selectedType = input.value;
        break;
      }
    }

    if (!selectedType || !["public", "private"].includes(selectedType)) {
      alert("Please select a valid community type (public or private)");
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", nameInput.value.trim());
      formData.append("description", descriptionInput.value.trim());
      formData.append("tags", JSON.stringify(currentTags));
      formData.append("type", selectedType); // Updated to use selectedType
      if (imageInput.files[0]) {
        formData.append("image", imageInput.files[0]); // Matches uploadMiddleware field
      }

      console.log("FormData:", {
        name: nameInput.value.trim(),
        description: descriptionInput.value.trim(),
        tags: currentTags,
        type: selectedType,
        image: imageInput.files[0] ? imageInput.files[0].name : "No image",
      });

      const response = await fetch("http://localhost:5000/api/communities", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message ||
            errorData.error ||
            `Server responded with status ${response.status}`
        );
      }
      const data = await response.json();
      console.log("Response:", data);

      form.reset();
      currentTags = [];
      renderTags();
      imagePreview.innerHTML = `
      <i class="fas fa-image"></i>
      <p>Upload an image (Recommended: 500x500px)</p>
    `;

      alert("Community created successfully!");
      window.location.href = "Dashboard.html";
    } catch (error) {
      console.error("Full error:", error);
      alert(`Error: ${error.message}`);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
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
      window.location.href = "Dashboard.html";
    }
  });
});
