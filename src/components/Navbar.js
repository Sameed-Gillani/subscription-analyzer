import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">📊</span>
        <span className="brand-name">SubTrack</span>
      </div>
      {user && (
        <>
          <div className="navbar-links">
            <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
              Dashboard
            </Link>
            <Link to="/subscriptions" className={`nav-link ${isActive('/subscriptions') ? 'active' : ''}`}>
              Subscriptions
            </Link>
            <Link to="/alerts" className={`nav-link ${isActive('/alerts') ? 'active' : ''}`}>
              Alerts
            </Link>
          </div>
          <div className="navbar-user">
            <span className="user-name">👤 {user.name}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        </>
      )}
    </nav>
  );
};

export default Navbar;
