import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

/**
 * Navigation bar component
 */
const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (): void => {
    logout();
    navigate('/communities');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/communities" className="navbar-logo">
          Discussify
        </Link>
        
        <ul className="navbar-menu">
          <li><Link to="/communities">Communities</Link></li>
          <li><Link to="/discussions">Discussions</Link></li>
          <li><Link to="/resources">Resources</Link></li>
          
          {isAuthenticated && (
            <>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/notifications">Notifications</Link></li>
              <li><Link to="/profile">Profile</Link></li>
              {isAdmin && <li><Link to="/admin">Admin Panel</Link></li>}
            </>
          )}
        </ul>
        
        <div className="navbar-user">
          {isAuthenticated ? (
            <>
              <span className="navbar-username">{user?.username}</span>
              <button onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;