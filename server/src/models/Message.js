const mongoose = require("mongoose");
const { Schema } = mongoose;

const messageSchema = new Schema(
  {
    content: {
      type: String,
      required: function () {
        return !this.files || this.files.length === 0;
      },
    },
    files: [
      {
        url: String,
        filename: String,
        fileType: String,
        size: Number,
      },
    ],
    community: {
      type: Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    messageType: {
      type: String,
      enum: ["text", "image", "file", "code"],
      default: "text",
    },
    codeLanguage: {
      type: String,
      default: "",
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    editedAt: Date,
    replies: [
      {
        type: Schema.Types.ObjectId,
        ref: "Message",
      },
    ],
    reactions: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
        },
        emoji: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
messageSchema.index({ community: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });
messageSchema.index({ createdAt: -1 });

// Virtual for formatted time
messageSchema.virtual("formattedTime").get(function () {
  return this.createdAt.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
});

// Ensure virtual fields are serialized
messageSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Message", messageSchema);
