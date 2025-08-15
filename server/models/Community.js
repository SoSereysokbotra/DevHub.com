const mongoose = require("mongoose");
const { Schema } = mongoose;

const communitySchema = new Schema({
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
  createdAt: {
    type: Date,
    default: Date.now,
  },
  owner: {
    // Rename to creator here and in any refs/queries
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

// Add text index for search functionality
communitySchema.index({ name: "text", description: "text", tags: "text" });

module.exports = mongoose.model("Community", communitySchema);
