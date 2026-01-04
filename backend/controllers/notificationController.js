const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * @route   GET /api/v1/notifications
 * @desc    Get user's notifications
 * @access  Private
 */
exports.getNotifications = async (req, res, next) => {
  try {
    const { unreadOnly } = req.query;

    let query = { user: req.user._id };

    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    const notifications = await Notification.find(query)
      .populate('community', 'name')
      .sort('-createdAt')
      .limit(50);

    res.status(200).json({
      notifications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/v1/notifications/:notificationId/read
 * @desc    Mark notification as read
 * @access  Private
 */
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.notificationId, user: req.user._id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        error: 'Notification not found'
      });
    }

    res.status(200).json({
      message: 'Notification marked as read'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/v1/notifications/settings
 * @desc    Update notification settings
 * @access  Private
 */
exports.updateSettings = async (req, res, next) => {
  try {
    const { newDiscussions, newResources } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        'notificationSettings.newDiscussions': newDiscussions,
        'notificationSettings.newResources': newResources
      },
      { new: true }
    );

    res.status(200).json({
      message: 'Notification settings updated',
      settings: user.notificationSettings
    });
  } catch (error) {
    next(error);
  }
};