const express = require('express');
const {
  createDiscussion,
  getDiscussions,
  getDiscussion,
  participateInDiscussion
} = require('../controllers/discussionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public routes (no authentication required)
router.get('/', getDiscussions);  // View all discussions
router.get('/:discussionId', getDiscussion);  // View single discussion

// Protected routes (authentication required)
router.post('/', protect, createDiscussion);
router.post('/:discussionId/participate', protect, participateInDiscussion);

module.exports = router;