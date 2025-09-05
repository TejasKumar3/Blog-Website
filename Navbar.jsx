import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="custom-navbar">
      {/* ... (rest of the component) */}
      <div className="navbar-brand">Blogs</div>
      <button className="hamburger" onClick={() => setIsOpen(!isOpen)}>
        ☰
      </button>
      <ul className={`nav-links ${isOpen ? 'open' : ''}`}>
        <li><NavLink to="/" end>Home</NavLink></li>
        <li><NavLink to="/about">About</NavLink></li>
        <li><NavLink to="/contact">Contact</NavLink></li>
        <li><NavLink to="/admin/dashboard">Admin</NavLink></li>
        {localStorage.getItem('adminToken') && (
          <li>
            <button
              className="logout-btn"
              onClick={() => {
                localStorage.removeItem('adminToken');
                // Use navigate for smoother client-side routing
                navigate('/admin/login');
              }}
            >
              Logout
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
