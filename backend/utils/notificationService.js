const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * Service for creating and managing notifications
 */
class NotificationService {
  /**
   * Create notifications for community members
   */
  async notifyMembers(communityId, excludeUserId, type, message, relatedItem) {
    try {
      const users = await User.find({
        communities: communityId,
        _id: { $ne: excludeUserId }
      });

      const notificationPromises = users.map(user => {
        // Check user's notification settings
        if (type === 'new_discussion' && !user.notificationSettings.newDiscussions) {
          return null;
        }
        if (type === 'new_resource' && !user.notificationSettings.newResources) {
          return null;
        }

        return Notification.create({
          user: user._id,
          type,
          message,
          relatedItem,
          community: communityId
        });
      });

      await Promise.all(notificationPromises.filter(p => p !== null));
    } catch (error) {
      console.error('Error creating notifications:', error);
    }
  }
}

module.exports = new NotificationService();