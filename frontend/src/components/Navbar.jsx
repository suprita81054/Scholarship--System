import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🎓 ScholarFinder</Link>
      <div className="links">
        {user?.role === 'student' && (
          <>
            <Link to="/recommended">Recommended</Link>
            <Link to="/scholarships">All Scholarships</Link>
            <Link to="/profile">My Profile</Link>
          </>
        )}
        {user?.role === 'admin' && (
          <>
            <Link to="/admin">Admin Dashboard</Link>
            <Link to="/scholarships">All Scholarships</Link>
          </>
        )}
        {user ? (
          <>
            <span className="user">Hi, {user.name}</span>
            <button className="btn small" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}