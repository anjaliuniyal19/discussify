const express = require('express');
const {
  shareResource,
  getResources,
  getResource
} = require('../controllers/resourceController');
const { protect } = require('../middleware/auth');
const { resourceValidation, validate } = require('../middleware/validation');

const router = express.Router();

// Public routes (no authentication required)
router.get('/', getResources);  // View all resources
router.get('/:resourceId', getResource);  // View single resource

// Protected routes (authentication required)
router.post('/', protect, resourceValidation, validate, shareResource);

module.exports = router;