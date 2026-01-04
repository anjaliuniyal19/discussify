const express = require('express');
const {
  createCommunity,
  getCommunities,
  getCommunity,
  joinCommunity,
  inviteUser,
  updateCommunity,
  deleteCommunity
} = require('../controllers/communityController');
const { protect, authorize } = require('../middleware/auth');
const { communityValidation, validate } = require('../middleware/validation');

const router = express.Router();

// Public routes (no authentication required)
router.get('/', getCommunities);  // View all communities
router.get('/:communityId', getCommunity);  // View single community

// Protected routes (authentication required)
router.post('/', protect, communityValidation, validate, createCommunity);
router.post('/:communityId/join', protect, joinCommunity);
router.post('/:communityId/invite', protect, inviteUser);
router.put('/:communityId', protect, updateCommunity);
router.delete('/:communityId', protect, authorize, deleteCommunity);

module.exports = router;