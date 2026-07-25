import { BookOpen, LayoutDashboard, LogIn, LogOut, Moon, SlidersHorizontal, Sun, UserRound } from 'lucide-react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <nav className="nav" aria-label="Primary navigation">
        <Link to="/" className="brand">
          <BookOpen size={24} aria-hidden="true" />
          <span>Personal Feed</span>
        </Link>

        <div className="nav-links">
          <NavLink to="/" end>
            Home
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/dashboard">
                <LayoutDashboard size={18} aria-hidden="true" />
                Dashboard
              </NavLink>
              <NavLink to="/preferences">
                <SlidersHorizontal size={18} aria-hidden="true" />
                Preferences
              </NavLink>
              <NavLink to="/profile">
                <UserRound size={18} aria-hidden="true" />
                {user?.name || 'Profile'}
              </NavLink>
            </>
          )}
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </button>
          {isAuthenticated ? (
            <button type="button" className="icon-button" onClick={handleLogout} aria-label="Log out">
              <LogOut size={19} aria-hidden="true" />
            </button>
          ) : (
            <Link to="/login" className="button button-primary">
              <LogIn size={18} aria-hidden="true" />
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
