import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Menu, Sparkles } from 'lucide-react';
import Button from './Button';
import Badge from './Badge';

const roleBadgeMap = {
  admin: { label: 'Administrator', variant: 'danger' },
  organizer: { label: 'Temple Organizer', variant: 'warning' },
  devotee: { label: 'Devotee', variant: 'primary' }
};

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleBadge = roleBadgeMap[user?.role] || { label: 'Devotee', variant: 'info' };

  return (
    <nav className="glass border-b border-slate-800 sticky top-0 z-40 px-4 sm:px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        {user && onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden text-slate-400 hover:text-slate-100 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Toggle Sidebar"
          >
            <Menu size={20} />
          </button>
        )}
        <Link to="/temples" className="flex items-center space-x-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <span className="text-xl font-extrabold bg-gradient-to-r from-amber-300 via-amber-200 to-indigo-400 bg-clip-text text-transparent tracking-tight">
              DarshanEase
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center space-x-3 sm:space-x-4">
        <Link
          to="/temples"
          className="hidden sm:inline-block text-sm font-medium text-slate-300 hover:text-amber-300 transition-colors"
        >
          Explore Temples
        </Link>

        {user ? (
          <>
            <Link
              to="/profile"
              className="flex items-center space-x-2 text-sm text-slate-300 hover:text-indigo-400 transition-colors"
            >
              <div className="h-8 w-8 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <UserIcon size={16} />
              </div>
              <div className="hidden sm:flex items-center space-x-2">
                <span className="font-semibold">{user.name}</span>
                <Badge variant={roleBadge.variant}>{roleBadge.label}</Badge>
              </div>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center space-x-1.5 border-slate-700 text-slate-300 hover:bg-slate-800/80"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </>
        ) : (
          <div className="flex items-center space-x-2.5">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-300 hover:text-indigo-400 transition-colors px-2"
            >
              Login
            </Link>
            <Link to="/register">
              <Button size="sm">Register</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
