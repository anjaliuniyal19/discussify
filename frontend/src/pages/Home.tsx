import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="home-header">
        <h1>Welcome to Discussify, {user?.username}!</h1>
        <p>Connect with communities, engage in discussions, and share resources.</p>
      </div>

      <div className="home-grid">
        <Link to="/communities" className="home-card">
          <h2>🏘️ Communities</h2>
          <p>Join existing communities or create your own</p>
        </Link>

        <Link to="/communities/create" className="home-card">
          <h2>➕ Create Community</h2>
          <p>Start a new community for your interests</p>
        </Link>

        <Link to="/discussions" className="home-card">
          <h2>💬 Discussions</h2>
          <p>Participate in ongoing conversations</p>
        </Link>

        <Link to="/resources" className="home-card">
          <h2>📚 Resources</h2>
          <p>Share and discover valuable content</p>
        </Link>

        <Link to="/profile" className="home-card">
          <h2>👤 Profile</h2>
          <p>Manage your profile and view your activity</p>
        </Link>

        <Link to="/notifications" className="home-card">
          <h2>🔔 Notifications</h2>
          <p>Stay updated with community activities</p>
        </Link>
      </div>
    </div>
  );
};

export default Home;