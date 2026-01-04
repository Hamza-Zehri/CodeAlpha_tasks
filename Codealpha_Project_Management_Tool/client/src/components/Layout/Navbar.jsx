import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layout, LogOut, User, Plus } from 'lucide-react';

function Navbar({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  return (
    <nav className="navbar glass">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <Layout size={24} className="logo-icon" />
          <span>ProjectHub</span>
        </Link>

        <div className="nav-links">
          <div className="user-info">
            <span className="username">{user.username}</span>
            <div className="avatar">
              {user.avatar ? <img src={user.avatar} alt={user.username} /> : <User size={18} />}
            </div>
          </div>
          <button className="btn-icon" onClick={handleLogout} title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </div>

    </nav>
  );
}

export default Navbar;
