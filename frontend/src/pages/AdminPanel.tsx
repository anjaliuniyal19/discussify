import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { User } from '../types';
import './AdminPanel.css';

const AdminPanel: React.FC = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchUsers();
  }, [isAdmin, navigate]);

  const fetchUsers = async (): Promise<void> => {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data.users);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching users:', err);
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string): Promise<void> => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      alert('User deleted successfully!');
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete user');
    }
  };

  const handleToggleAdmin = async (userId: string, currentStatus: boolean): Promise<void> => {
    try {
      await api.put(`/admin/users/${userId}`, { isAdmin: !currentStatus });
      alert('User status updated!');
      fetchUsers();
    } catch (err) {
      alert('Failed to update user status');
    }
  };

  if (loading) {
    return <div className="loading">Loading admin panel...</div>;
  }

  return (
    <div className="container">
      <h1>Admin Panel</h1>

      <div className="admin-section">
        <h2>User Management</h2>
        <div className="users-table">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Admin</th>
                <th>Communities</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id || user.id}>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge ${user.isAdmin ? 'badge-success' : 'badge-secondary'}`}>
                      {user.isAdmin ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>{user.communities?.length || 0}</td>
                  <td>
                    <button
                      onClick={() => handleToggleAdmin(user._id || user.id || '', user.isAdmin)}
                      className="btn btn-secondary btn-small"
                    >
                      Toggle Admin
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user._id || user.id || '')}
                      className="btn btn-danger btn-small"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;