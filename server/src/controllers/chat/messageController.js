const Message = require("../../models/Message");
const Community = require("../../models/Community");

// Send a message
const sendMessage = async (req, res) => {
  try {
    // Check if req.body exists
    if (!req.body) {
      return res.status(400).json({
        success: false,
        error: "Request body is missing",
      });
    }

    const { communityId } = req.params;
    const {
      content,
      files = [],
      messageType = "text",
      codeLanguage = "",
    } = req.body;

    const userId = req.user.userId;

    console.log("Sending message to community:", communityId);
    console.log("User ID:", userId);
    console.log("Content:", content);
    console.log("Full request body:", req.body);

    // Check if community exists and user is a member
    const community = await Community.findOne({
      _id: communityId,
      $or: [{ owner: userId }, { members: userId }],
    });

    if (!community) {
      return res.status(404).json({
        success: false,
        error: "Community not found or you are not a member",
      });
    }

    // Validate message content
    if (!content && (!files || files.length === 0)) {
      return res.status(400).json({
        success: false,
        error: "Message content or files are required",
      });
    }

    // Create message
    const message = new Message({
      content: content || "",
      files,
      community: communityId,
      sender: userId,
      messageType,
      codeLanguage,
    });

    const savedMessage = await message.save();

    // Add message to community and update activity
    community.messages.push(savedMessage._id);
    community.messageCount += 1;
    community.lastActivity = new Date();
    await community.save();

    // Populate sender info for response
    await savedMessage.populate(
      "sender",
      "firstName lastName fullName avatar email"
    );

    console.log("Message saved successfully:", savedMessage._id);

    res.status(201).json({
      success: true,
      message: savedMessage,
    });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({
      success: false,
      error: "Something went wrong",
      message: error.message,
    });
  }
};

// Get messages for a community
const getMessages = async (req, res) => {
  try {
    const { communityId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const userId = req.user.userId;

    console.log("Fetching messages for community:", communityId);

    // Check if user is a member of the community
    const community = await Community.findOne({
      _id: communityId,
      $or: [{ owner: userId }, { members: userId }],
    });

    if (!community) {
      return res.status(404).json({
        success: false,
        error: "Community not found or you are not a member",
      });
    }

    const skip = (page - 1) * limit;

    const messages = await Message.find({ community: communityId })
      .populate("sender", "firstName lastName fullName avatar email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Reverse to show oldest first at the bottom
    const reversedMessages = messages.reverse();

    const totalMessages = await Message.countDocuments({
      community: communityId,
    });

    console.log(`Found ${reversedMessages.length} messages`);

    res.status(200).json({
      success: true,
      messages: reversedMessages,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalMessages / limit),
        totalMessages,
        hasNext: page * limit < totalMessages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({
      success: false,
      error: "Something went wrong",
      message: error.message,
    });
  }
};

// Edit a message
const editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    const userId = req.user.userId;

    const message = await Message.findOne({
      _id: messageId,
      sender: userId,
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        error: "Message not found or you don't have permission to edit it",
      });
    }

    message.content = content;
    message.isEdited = true;
    message.editedAt = new Date();

    const updatedMessage = await message.save();
    await updatedMessage.populate(
      "sender",
      "firstName lastName fullName avatar email"
    );

    res.status(200).json({
      success: true,
      message: updatedMessage,
    });
  } catch (error) {
    console.error("Error editing message:", error);
    res.status(500).json({
      success: false,
      error: "Something went wrong",
      message: error.message,
    });
  }
};

// Delete a message
const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.userId;

    const message = await Message.findOne({
      _id: messageId,
      sender: userId,
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        error: "Message not found or you don't have permission to delete it",
      });
    }

    // Remove message from community
    await Community.findByIdAndUpdate(message.community, {
      $pull: { messages: messageId },
      $inc: { messageCount: -1 },
    });

    await Message.deleteOne({ _id: messageId });

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({
      success: false,
      error: "Something went wrong",
      message: error.message,
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  editMessage,
  deleteMessage,
};
