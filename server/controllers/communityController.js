const Community = require("../models/Community");
const { uploadToCloudinary } = require("../services/cloudinaryService");
const mongoose = require("mongoose"); // Add this if not already present

// server/controllers/communityController.js
const createCommunity = async (req, res) => {
  try {
    console.log("=== CREATE COMMUNITY DEBUG ===");
    console.log("req.user:", req.user);

    // The user ID should now be directly available as req.user.userId
    const userId = req.user.userId;

    console.log("Creating community for user:", userId);

    if (!userId) {
      console.error("User ID is undefined in req.user");
      return res.status(401).json({
        success: false,
        error: "User authentication failed",
        message: "User ID not found",
      });
    }

    let imageUrl = null;
    if (req.file) {
      console.log("Processing image upload...");
      try {
        imageUrl = await uploadToCloudinary(
          req.file.buffer,
          req.file.originalname
        );
        console.log("Image uploaded to Cloudinary:", imageUrl);
      } catch (uploadError) {
        console.error("Cloudinary upload failed:", uploadError);
      }
    }

    const tags =
      typeof req.body.tags === "string"
        ? JSON.parse(req.body.tags)
        : req.body.tags || [];

    const community = new Community({
      name: req.body.name,
      description: req.body.description,
      tags: tags,
      owner: userId,
      imageUrl: imageUrl,
      type: req.body.type || "public",
    });

    const savedCommunity = await community.save();
    console.log("Community created successfully:", savedCommunity._id);

    res.status(201).json({
      success: true,
      community: savedCommunity,
    });
  } catch (error) {
    console.error("Error creating community:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: "Something went wrong",
      message: error.message,
    });
  }
};

const getUserCommunities = async (req, res) => {
  try {
    // FIXED: Get user ID from auth token instead of params
    const userId = req.user.userId;
    console.log("Fetching communities for authenticated userId:", userId);

    const communities = await Community.find({
      owner: new mongoose.Types.ObjectId(userId),
    }).lean();

    console.log("Fetched communities:", communities);

    res.status(200).json({
      success: true,
      communities: communities || [], // Return empty array if no communities
    });
  } catch (error) {
    console.error("Error fetching communities:", error);
    res.status(500).json({
      success: false,
      error: "Something went wrong",
      message: error.message,
    });
  }
};

const deleteCommunity = async (req, res) => {
  try {
    const { communityId } = req.params;
    const userId = req.user.userId; // From auth middleware

    // Find the community and verify ownership
    const community = await Community.findOne({
      _id: communityId,
      owner: userId,
    });

    if (!community) {
      return res.status(404).json({
        success: false,
        error: "Community not found or you don't have permission to delete it",
      });
    }

    // Delete the community
    await Community.deleteOne({ _id: communityId });

    res.status(200).json({
      success: true,
      message: "Community deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting community:", error);
    res.status(500).json({
      success: false,
      error: "Something went wrong",
      message: error.message,
    });
  }
};

module.exports = {
  createCommunity,
  getUserCommunities,
  deleteCommunity,
};
