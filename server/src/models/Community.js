const mongoose = require("mongoose");
const { Schema } = mongoose;

const communitySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    description: {
      type: String,
      required: true,
      minlength: 50,
    },
    type: {
      type: String,
      required: true,
      enum: ["public", "private"],
    },
    tags: [
      {
        type: String,
        required: true,
      },
    ],
    imageUrl: String,
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    // Add these new fields for messaging
    messages: [
      {
        type: Schema.Types.ObjectId,
        ref: "Message",
      },
    ],
    lastActivity: {
      type: Date,
      default: Date.now,
    },
    messageCount: {
      type: Number,
      default: 0,
    },
    memberCount: {
      type: Number,
      default: 1, // Starts with owner
    },
  },
  {
    timestamps: true, // This will add createdAt and updatedAt automatically
  }
);

// Add text index for search functionality
communitySchema.index({ name: "text", description: "text", tags: "text" });

// Update lastActivity when new messages are added
communitySchema.methods.updateLastActivity = function () {
  this.lastActivity = new Date();
  return this.save();
};

// Update member count when members are added/removed
communitySchema.methods.updateMemberCount = function () {
  this.memberCount = this.members.length + 1; // +1 for owner
  return this.save();
};

// Virtual for total members (owner + members)
communitySchema.virtual("totalMembers").get(function () {
  return this.members.length + 1;
});

// Ensure virtual fields are serialized
communitySchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Community", communitySchema);
