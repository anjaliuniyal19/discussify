const express = require('express');
const {
  getNotifications,
  markAsRead,
  updateSettings
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getNotifications);
router.put('/:notificationId/read', protect, markAsRead);
router.put('/settings', protect, updateSettings);

module.exports = router;