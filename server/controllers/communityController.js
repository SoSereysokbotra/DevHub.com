const Community = require("../models/Community");
const { uploadToCloudinary } = require("../services/cloudinaryService");

const createCommunity = async (req, res) => {
  try {
    console.log("Creating community with data:", {
      name: req.body.name,
      description: req.body.description,
      tags: req.body.tags,
      type: req.body.type,
      userId: req.user.userId,
      file: req.file ? true : false,
    });

    let imageUrl = null;
    if (req.file) {
      console.log("Processing image upload...");
      imageUrl = await uploadToCloudinary(
        req.file.buffer,
        req.file.originalname
      );
      console.log("Image uploaded to Cloudinary:", imageUrl);
    }

    const tags =
      typeof req.body.tags === "string"
        ? JSON.parse(req.body.tags)
        : req.body.tags;

    const community = new Community({
      name: req.body.name,
      description: req.body.description,
      tags: tags,
      owner: req.user.userId, // Changed from creator
      imageUrl: imageUrl,
      type: req.body.type || "public",
    });

    const savedCommunity = await community.save();
    console.log("Community created successfully:", savedCommunity);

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
    if (
      error.message.includes("Cloudinary") ||
      error.message.includes("signature") ||
      error.message.includes("Unauthorized") ||
      (error.http_code && error.http_code === 401)
    ) {
      return res.status(500).json({
        success: false,
        error: "Image upload failed",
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

module.exports = {
  createCommunity,
};
