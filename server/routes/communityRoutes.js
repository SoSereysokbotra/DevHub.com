const express = require("express");
const router = express.Router();
const communityController = require("../controllers/communityController");
const authMiddleware = require("../middlewares/authMiddleware");
const uploadMiddleware = require("../middlewares/uploadMiddleware");

router.post(
  "/",
  authMiddleware.authenticateToken,
  uploadMiddleware.single("image"), // Single Multer middleware instance
  communityController.createCommunity
);

module.exports = router;
