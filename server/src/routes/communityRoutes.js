const express = require("express");
const router = express.Router();
const communityController = require("../controllers/community/communityController");
const messageController = require("../controllers/chat/messageController");
const authMiddleware = require("../middlewares/auth/authMiddleware");
const uploadMiddleware = require("../middlewares/uploadMiddleware");

// Apply auth middleware FIRST
router.use(authMiddleware.authenticateToken);

// THEN add debug middleware - now it will have access to req.user
router.use((req, res, next) => {
  console.log("=== ROUTE DEBUG ===");
  console.log("Path:", req.path);
  console.log("Method:", req.method);
  console.log("User:", req.user); // This will now show the user object
  next();
});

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
