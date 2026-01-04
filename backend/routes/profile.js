const express = require('express');
const {
  updateProfile,
  uploadProfilePicture,
  getActivity
} = require('../controllers/profileController');
const { protect } = require('../middleware/auth');
const { profileValidation, validate } = require('../middleware/validation');

const router = express.Router();

router.put('/', protect, profileValidation, validate, updateProfile);
router.post('/picture', protect, uploadProfilePicture);
router.get('/activity', protect, getActivity);

module.exports = router;