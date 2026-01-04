const mongoose = require('mongoose');

/**
 * Notification Schema
 * Handles user notifications for discussions and resources
 */
const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['new_discussion', 'new_resource', 'new_comment'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  relatedItem: {
    itemType: {
      type: String,
      enum: ['Discussion', 'Resource']
    },
    itemId: {
      type: mongoose.Schema.Types.ObjectId
    }
  },
  community: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);