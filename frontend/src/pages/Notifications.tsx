import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import api from '../services/api';
import { Notification } from '../types';
import './Notifications.css';

interface NotificationSettings {
  newDiscussions: boolean;
  newResources: boolean;
}

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    newDiscussions: true,
    newResources: true
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async (): Promise<void> => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.notifications);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string): Promise<void> => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      setNotifications(notifications.map(n =>
        n._id === notificationId ? { ...n, isRead: true } : n
      ));
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const handleUpdateSettings = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    try {
      await api.put('/notifications/settings', settings);
      alert('Notification settings updated!');
      setShowSettings(false);
    } catch (err) {
      alert('Failed to update settings');
    }
  };

  if (loading) {
    return <div className="loading">Loading notifications...</div>;
  }

  return (
    <div className="container">
      <div className="notifications-header">
        <h1>Notifications</h1>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="btn btn-secondary"
        >
          {showSettings ? 'Hide Settings' : 'Settings'}
        </button>
      </div>

      {showSettings && (
        <div className="card settings-card">
          <h3>Notification Settings</h3>
          <form onSubmit={handleUpdateSettings}>
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings.newDiscussions}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setSettings({
                    ...settings,
                    newDiscussions: e.target.checked
                  })}
                />
                <span>Notify me about new discussions</span>
              </label>
            </div>
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings.newResources}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setSettings({
                    ...settings,
                    newResources: e.target.checked
                  })}
                />
                <span>Notify me about new resources</span>
              </label>
            </div>
            <button type="submit" className="btn btn-primary">
              Save Settings
            </button>
          </form>
        </div>
      )}

      <div className="notifications-list">
        {notifications.length > 0 ? (
          notifications.map(notification => (
            <div
              key={notification._id}
              className={`notification-item ${notification.isRead ? 'read' : 'unread'}`}
              onClick={() => !notification.isRead && handleMarkAsRead(notification._id)}
            >
              <div className="notification-content">
                <p>{notification.message}</p>
                <span className="notification-meta">
                  {notification.community?.name} • {new Date(notification.createdAt).toLocaleDateString()}
                </span>
              </div>
              {!notification.isRead && <div className="unread-indicator"></div>}
            </div>
          ))
        ) : (
          <p className="no-results">No notifications yet.</p>
        )}
      </div>
    </div>
  );
};

export default Notifications;