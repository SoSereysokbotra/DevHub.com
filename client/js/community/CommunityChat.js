document.addEventListener("DOMContentLoaded", function () {
  // DOM Elements
  const backButton = document.getElementById("back-button");
  const chatMessages = document.getElementById("chat-messages");
  const messageInput = document.getElementById("message-input");
  const sendButton = document.getElementById("send-button");
  const communityName = document.getElementById("community-name");
  const memberCount = document.getElementById("member-count");
  const onlineCount = document.getElementById("online-count");
  const attachFileButton = document.getElementById("attach-file");
  const insertCodeButton = document.getElementById("insert-code");
  const addEmojiButton = document.getElementById("add-emoji");
  const fileInput = document.getElementById("file-input");
  const previewArea = document.getElementById("preview-area");
  const codeModal = document.getElementById("code-modal");
  const membersModal = document.getElementById("members-modal");
  const membersButton = document.getElementById("members-button");

  // State variables
  let currentCommunityId = null;
  let currentUser = null;
  let messages = [];
  let uploadedFiles = [];
  let socket = null;

  // Initialize chat
  initChat();

  function initChat() {
    // Load community data from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    currentCommunityId = urlParams.get("id");
    const name = urlParams.get("name");
    const members = urlParams.get("members");

    if (name) {
      communityName.textContent = name;
      document.title = `${name} - DevCommunity`;
    }

    if (members) {
      memberCount.textContent = `${members} members`;
    }

    // Load current user
    loadCurrentUser();

    // Load messages
    loadMessages();

    // Initialize WebSocket connection
    initWebSocket();

    // Setup event listeners
    setupEventListeners();
  }

  function loadCurrentUser() {
    // Get current user from authentication
    fetch("http://localhost:5000/api/auth/me", {
      credentials: "include",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Not authenticated");
        }
        return response.json();
      })
      .then((user) => {
        currentUser = user;
        updateUI();
      })
      .catch((error) => {
        console.error("Error loading user:", error);
        // Redirect to login if not authenticated
        window.location.href = "/html/components/auth/Login.html";
      });
  }

  function initWebSocket() {
    // In a real implementation, you'd connect to your WebSocket server
    console.log("WebSocket connection would be established here");

    // Simulate real-time updates
    setInterval(() => {
      if (Math.random() > 0.7) {
        // 30% chance of receiving a new message
        simulateIncomingMessage();
      }
    }, 10000);
  }

  function simulateIncomingMessage() {
    const sampleMessages = [
      {
        id: Date.now(),
        user: "Jane Doe",
        avatar: "https://via.placeholder.com/40",
        content: "Has anyone tried the new React features?",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isCode: false,
        timestamp: new Date(),
      },
      {
        id: Date.now(),
        user: "John Smith",
        avatar: "https://via.placeholder.com/40",
        content:
          "Check out this cool function:\n\n```javascript\nconst greet = (name) => `Hello, ${name}!`;\n```",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isCode: true,
        language: "javascript",
        timestamp: new Date(),
      },
    ];

    const randomMessage =
      sampleMessages[Math.floor(Math.random() * sampleMessages.length)];
    addMessageToChat(randomMessage, true);
  }

  // Replace the loadMessages function in CommunityChat.js:
  function loadMessages() {
    if (!currentCommunityId) return;

    // Show loading state
    chatMessages.innerHTML = `
    <div class="loading-messages">
      <i class="fas fa-spinner fa-spin"></i>
      <p>Loading messages...</p>
    </div>
  `;

    fetch(
      `http://localhost:5000/api/communities/${currentCommunityId}/messages`,
      {
        credentials: "include",
      }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load messages");
        }
        return response.json();
      })
      .then((data) => {
        if (data.success) {
          messages = data.messages || [];
          renderMessages();
        } else {
          throw new Error(data.error || "Failed to load messages");
        }
      })
      .catch((error) => {
        console.error("Error loading messages:", error);
        chatMessages.innerHTML = `
        <div class="error-state">
          <i class="fas fa-exclamation-triangle"></i>
          <p>Failed to load messages. Please try again.</p>
          <button id="retry-load-messages" class="retry-btn">Retry</button>
        </div>
      `;

        document
          .getElementById("retry-load-messages")
          .addEventListener("click", loadMessages);
      });
  }

  // Replace the sendMessage function in CommunityChat.js:
  async function sendMessage() {
    const messageText = messageInput.value.trim();

    if (messageText === "" && uploadedFiles.length === 0) {
      return;
    }

    // Create message object for optimistic update
    const tempMessage = {
      _id: `temp-${Date.now()}`,
      content: messageText,
      sender: {
        _id: currentUser?._id,
        fullName: currentUser?.fullName || "You",
        avatar: currentUser?.avatar || "https://via.placeholder.com/40",
      },
      formattedTime: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      createdAt: new Date(),
      isCode: messageText.includes("```"),
      files: uploadedFiles.map((file) => ({
        name: file.file.name,
        type: file.type,
        url: URL.createObjectURL(file.file),
      })),
      messageType: messageText.includes("```") ? "code" : "text",
    };

    // Add message to chat immediately (optimistic update)
    addMessageToChat(tempMessage, false);

    // Clear input and previews
    messageInput.value = "";
    messageInput.style.height = "auto";
    previewArea.innerHTML = "";
    uploadedFiles = [];
    sendButton.disabled = true;

    try {
      const response = await fetch(
        `http://localhost:5000/api/communities/${currentCommunityId}/messages`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: messageText,
            files: tempMessage.files,
            messageType: tempMessage.messageType,
            codeLanguage: getCodeLanguage(messageText),
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to send message");
      }

      const data = await response.json();
      console.log("Message sent successfully:", data);

      // Replace temporary message with server message
      if (data.success && data.message) {
        // You can update the message in the UI if needed
        const messageElement = document.querySelector(
          `[data-message-id="${tempMessage._id}"]`
        );
        if (messageElement) {
          messageElement.setAttribute("data-message-id", data.message._id);
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
      // Show error message to user
      showMessageError("Failed to send message. Please try again.");

      // Optionally remove the optimistic message on error
      const tempMessageElement = document.querySelector(
        `[data-message-id="${tempMessage._id}"]`
      );
      if (tempMessageElement) {
        tempMessageElement.remove();
      }
    }
  }

  // Helper function to detect code language
  function getCodeLanguage(content) {
    const match = content.match(/```(\w+)/);
    return match ? match[1] : "";
  }

  // Update the createMessageElement function to use the new data structure:
  function createMessageElement(message, isIncoming = false) {
    const messageDiv = document.createElement("div");
    const isCurrentUser = message.sender._id === currentUser?._id;
    messageDiv.className = `message ${isCurrentUser ? "outgoing" : "incoming"}`;
    messageDiv.setAttribute("data-message-id", message._id);

    let contentHTML = "";

    // Add files if any
    if (message.files && message.files.length > 0) {
      message.files.forEach((file) => {
        if (file.type === "image") {
          contentHTML += `
          <div class="message-file">
            <img src="${file.url}" alt="${file.name}" class="file-image">
            <div class="file-info">${file.name}</div>
          </div>
        `;
        } else {
          contentHTML += `
          <div class="message-file">
            <i class="fas fa-file"></i>
            <div class="file-info">
              <div class="file-name">${file.name}</div>
              <a href="${file.url}" download="${file.name}" class="download-file">Download</a>
            </div>
          </div>
        `;
        }
      });
    }

    // Add text content
    if (message.content) {
      contentHTML += `
      <div class="message-content">
        ${
          message.isCode || message.messageType === "code"
            ? renderCodeBlock(message.content)
            : formatMessageText(message.content)
        }
      </div>
    `;
    }

    messageDiv.innerHTML = `
    <div class="message-avatar">
      <img src="${message.sender.avatar}" alt="${message.sender.fullName}">
    </div>
    <div class="message-body">
      <div class="message-header">
        <span class="message-user">${message.sender.fullName}</span>
        <span class="message-time">${
          message.formattedTime ||
          new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        }</span>
        ${message.isEdited ? '<span class="edited-badge">(edited)</span>' : ""}
      </div>
      ${contentHTML}
    </div>
  `;

    return messageDiv;
  }

  function setupEventListeners() {
    // Back button
    backButton.addEventListener("click", function () {
      window.location.href = "/dashboard";
    });

    // Send message
    sendButton.addEventListener("click", sendMessage);

    messageInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    // Message input changes
    messageInput.addEventListener("input", function () {
      // Auto-resize
      this.style.height = "auto";
      this.style.height = this.scrollHeight + "px";

      // Enable/disable send button
      sendButton.disabled =
        this.value.trim() === "" && uploadedFiles.length === 0;
    });

    // File attachment
    attachFileButton.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", handleFileUpload);

    // Code insertion
    insertCodeButton.addEventListener("click", showCodeModal);

    // Members list
    membersButton.addEventListener("click", showMembersModal);

    // Modal controls
    document
      .getElementById("close-code-modal")
      .addEventListener("click", hideCodeModal);
    document
      .getElementById("cancel-code")
      .addEventListener("click", hideCodeModal);
    document
      .getElementById("insert-code-btn")
      .addEventListener("click", insertCode);

    document
      .getElementById("close-members-modal")
      .addEventListener("click", hideMembersModal);

    // Close modals when clicking outside
    [codeModal, membersModal].forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          modal.style.display = "none";
        }
      });
    });
  }

  function handleFileUpload(event) {
    const files = Array.from(event.target.files);

    files.forEach((file) => {
      if (file.size > 10 * 1024 * 1024) {
        // 10MB limit
        alert("File size too large. Maximum size is 10MB.");
        return;
      }

      const fileObj = {
        file: file,
        id: Date.now() + Math.random(),
        type: file.type.startsWith("image/") ? "image" : "file",
      };

      uploadedFiles.push(fileObj);
      displayFilePreview(fileObj);
    });

    // Reset file input
    fileInput.value = "";

    // Enable send button if there are files
    sendButton.disabled =
      messageInput.value.trim() === "" && uploadedFiles.length === 0;
  }

  function displayFilePreview(fileObj) {
    const preview = document.createElement("div");
    preview.className = "file-preview";
    preview.innerHTML = `
      ${
        fileObj.type === "image"
          ? `<img src="${URL.createObjectURL(fileObj.file)}" alt="Preview">`
          : `<i class="fas fa-file"></i>`
      }
      <span class="file-name">${fileObj.file.name}</span>
      <button class="remove-file" data-file-id="${fileObj.id}">&times;</button>
    `;

    previewArea.appendChild(preview);

    // Add remove functionality
    preview
      .querySelector(".remove-file")
      .addEventListener("click", function () {
        const fileId = this.getAttribute("data-file-id");
        removeFile(fileId);
        preview.remove();
      });
  }

  function removeFile(fileId) {
    uploadedFiles = uploadedFiles.filter((file) => file.id != fileId);
    sendButton.disabled =
      messageInput.value.trim() === "" && uploadedFiles.length === 0;
  }

  function showCodeModal() {
    codeModal.style.display = "flex";
    document.getElementById("code-content").focus();
  }

  function hideCodeModal() {
    codeModal.style.display = "none";
    document.getElementById("code-content").value = "";
  }

  function insertCode() {
    const language = document.getElementById("code-language").value;
    const code = document.getElementById("code-content").value.trim();

    if (!code) {
      alert("Please enter some code");
      return;
    }

    const codeBlock = `\`\`\`${language}\n${code}\n\`\`\``;

    // Append to message input
    if (messageInput.value) {
      messageInput.value += "\n" + codeBlock;
    } else {
      messageInput.value = codeBlock;
    }

    // Trigger input event for resize
    messageInput.dispatchEvent(new Event("input"));

    hideCodeModal();
  }

  function showMembersModal() {
    loadMembersList();
    membersModal.style.display = "flex";
  }

  function hideMembersModal() {
    membersModal.style.display = "none";
  }

  function loadMembersList() {
    const membersList = document.getElementById("members-list");

    // Simulate loading members
    const members = [
      {
        name: "Jane Doe",
        role: "Admin",
        online: true,
        avatar: "https://via.placeholder.com/40",
      },
      {
        name: "John Smith",
        role: "Member",
        online: true,
        avatar: "https://via.placeholder.com/40",
      },
      {
        name: "Alice Johnson",
        role: "Member",
        online: false,
        avatar: "https://via.placeholder.com/40",
      },
      {
        name: "Bob Wilson",
        role: "Member",
        online: true,
        avatar: "https://via.placeholder.com/40",
      },
    ];

    membersList.innerHTML = members
      .map(
        (member) => `
      <div class="member-item ${member.online ? "online" : ""}">
        <img src="${member.avatar}" alt="${member.name}" class="member-avatar">
        <div class="member-info">
          <span class="member-name">${member.name}</span>
          <span class="member-role">${member.role}</span>
        </div>
        <div class="member-status">
          ${
            member.online
              ? '<span class="status-online">Online</span>'
              : '<span class="status-offline">Offline</span>'
          }
        </div>
      </div>
    `
      )
      .join("");

    // Update online count
    const onlineMembers = members.filter((m) => m.online).length;
    onlineCount.textContent = onlineMembers;
  }

  // Replace the sendMessage function in CommunityChat.js:
  async function sendMessage() {
    const messageText = messageInput.value.trim();

    if (messageText === "" && uploadedFiles.length === 0) {
      return;
    }

    // Create message object for optimistic update
    const tempMessage = {
      _id: `temp-${Date.now()}`,
      content: messageText,
      sender: {
        _id: currentUser?._id,
        fullName: currentUser?.fullName || "You",
        avatar: currentUser?.avatar || "https://via.placeholder.com/40",
      },
      formattedTime: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      createdAt: new Date(),
      isCode: messageText.includes("```"),
      files: uploadedFiles.map((file) => ({
        name: file.file.name,
        type: file.type,
        url: URL.createObjectURL(file.file),
      })),
      messageType: messageText.includes("```") ? "code" : "text",
    };

    // Add message to chat immediately (optimistic update)
    addMessageToChat(tempMessage, false);

    // Clear input and previews
    messageInput.value = "";
    messageInput.style.height = "auto";
    previewArea.innerHTML = "";
    uploadedFiles = [];
    sendButton.disabled = true;

    try {
      // Prepare the request body
      const requestBody = {
        content: messageText,
        files: tempMessage.files,
        messageType: tempMessage.messageType,
        codeLanguage: getCodeLanguage(messageText),
      };

      console.log("Sending message with body:", requestBody);

      const response = await fetch(
        `http://localhost:5000/api/communities/${currentCommunityId}/messages`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server response not OK:", errorText);
        throw new Error(`Failed to send message: ${response.status}`);
      }

      const data = await response.json();
      console.log("Message sent successfully:", data);

      // Replace temporary message with server message
      if (data.success && data.message) {
        const messageElement = document.querySelector(
          `[data-message-id="${tempMessage._id}"]`
        );
        if (messageElement) {
          messageElement.setAttribute("data-message-id", data.message._id);
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
      // Show error message to user
      showMessageError("Failed to send message. Please try again.");

      // Optionally remove the optimistic message on error
      const tempMessageElement = document.querySelector(
        `[data-message-id="${tempMessage._id}"]`
      );
      if (tempMessageElement) {
        tempMessageElement.remove();
      }
    }
  }

  function addMessageToChat(message, isIncoming = false) {
    const messageElement = createMessageElement(message, isIncoming);

    // Remove loading state if it's the first message
    if (chatMessages.querySelector(".loading-messages")) {
      chatMessages.innerHTML = "";
    }

    // Remove empty state if it exists
    if (chatMessages.querySelector(".empty-state")) {
      chatMessages.innerHTML = "";
    }

    chatMessages.appendChild(messageElement);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Apply syntax highlighting to code blocks
    if (message.isCode) {
      setTimeout(() => {
        const codeBlocks = messageElement.querySelectorAll("pre code");
        codeBlocks.forEach((block) => {
          hljs.highlightElement(block);
        });
      }, 100);
    }
  }

  function createMessageElement(message, isIncoming = false) {
    const messageDiv = document.createElement("div");
    messageDiv.className = `message ${isIncoming ? "incoming" : "outgoing"}`;
    messageDiv.setAttribute("data-message-id", message.id);

    let contentHTML = "";

    // Add files if any
    if (message.files && message.files.length > 0) {
      message.files.forEach((file) => {
        if (file.type === "image") {
          contentHTML += `
            <div class="message-file">
              <img src="${file.url}" alt="${file.name}" class="file-image">
              <div class="file-info">${file.name}</div>
            </div>
          `;
        } else {
          contentHTML += `
            <div class="message-file">
              <i class="fas fa-file"></i>
              <div class="file-info">
                <div class="file-name">${file.name}</div>
                <a href="${file.url}" download="${file.name}" class="download-file">Download</a>
              </div>
            </div>
          `;
        }
      });
    }

    // Add text content
    if (message.content) {
      contentHTML += `
        <div class="message-content">
          ${
            message.isCode
              ? renderCodeBlock(message.content)
              : formatMessageText(message.content)
          }
        </div>
      `;
    }

    messageDiv.innerHTML = `
      <div class="message-avatar">
        <img src="${message.avatar}" alt="${message.user}">
      </div>
      <div class="message-body">
        <div class="message-header">
          <span class="message-user">${message.user}</span>
          <span class="message-time">${message.time}</span>
        </div>
        ${contentHTML}
      </div>
    `;

    return messageDiv;
  }

  function formatMessageText(text) {
    // Convert URLs to links
    text = text.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a href="$1" target="_blank" rel="noopener">$1</a>'
    );

    // Convert line breaks
    text = text.replace(/\n/g, "<br>");

    return text;
  }

  function renderCodeBlock(content) {
    const codeMatch = content.match(/```([a-z]*)\n([\s\S]*?)\n```/);
    if (!codeMatch) return escapeHtml(content);

    const language = codeMatch[1] || "";
    const code = codeMatch[2];

    return `
      <div class="code-block">
        <div class="code-header">
          <span class="code-language">${language || "text"}</span>
          <button class="copy-code" onclick="copyCode(this)">
            <i class="fas fa-copy"></i> Copy
          </button>
        </div>
        <pre><code class="language-${
          language || "text"
        }">${escapeHtml(code)}</code></pre>
      </div>
    `;
  }

  function escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderMessages() {
    if (messages.length === 0) {
      chatMessages.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-comments"></i>
          <p>No messages yet. Start the conversation!</p>
        </div>
      `;
      return;
    }

    chatMessages.innerHTML = "";

    messages.forEach((message) => {
      const isIncoming = message.user !== "You";
      addMessageToChat(message, isIncoming);
    });
  }

  function updateUI() {
    // Update UI based on current user and community
    if (currentUser) {
      console.log("User loaded:", currentUser.fullName);
    }
  }

  // Global function for copying code
  window.copyCode = function (button) {
    const codeBlock = button.closest(".code-block");
    const code = codeBlock.querySelector("code").textContent;

    navigator.clipboard
      .writeText(code)
      .then(() => {
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check"></i> Copied!';
        button.style.background = "#27ae60";

        setTimeout(() => {
          button.innerHTML = originalText;
          button.style.background = "";
        }, 2000);
      })
      .catch((err) => {
        console.error("Failed to copy code: ", err);
        alert("Failed to copy code to clipboard");
      });
  };
});
