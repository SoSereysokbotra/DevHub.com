const express = require("express");
const router = express.Router();
const communityController = require("../controllers/communityController");
const messageController = require("../controllers/messageController");
const authMiddleware = require("../middlewares/authMiddleware");
const uploadMiddleware = require("../middlewares/uploadMiddleware");
// Create community
router.post(
  "/",
  authMiddleware.authenticateToken,
  uploadMiddleware.single("image"),
  communityController.createCommunity
);

// Get user's communities - FIXED: This should be the route your frontend is calling
router.get(
  "/user/communities",
  authMiddleware.authenticateToken,
  communityController.getUserCommunities
);

// Get communities by user ID
router.get(
  "/user/:userId/communities",
  authMiddleware.authenticateToken,
  communityController.getUserCommunities
);

// Delete community
router.delete(
  "/:communityId",
  authMiddleware.authenticateToken,
  communityController.deleteCommunity
);

router.post(
  "/:communityId/messages",
  authMiddleware.authenticateToken,
  messageController.sendMessage
);

router.get(
  "/:communityId/messages",
  authMiddleware.authenticateToken,
  messageController.getMessages
);

module.exports = router;
