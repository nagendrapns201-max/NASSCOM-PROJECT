import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  Ticket,
  CalendarCheck,
  Users,
  User,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const commonLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Temple Directory', path: '/temples', icon: Landmark }
  ];

  const roleLinks = [];

  if (user?.role === 'devotee') {
    roleLinks.push({ name: 'My Bookings', path: '/bookings', icon: Ticket });
  }

  if (user?.role === 'organizer') {
    roleLinks.push(
      { name: 'Manage Temples', path: '/organizer/temples', icon: Landmark },
      { name: 'Temple Bookings', path: '/organizer/bookings', icon: CalendarCheck },
      { name: 'My Personal Bookings', path: '/bookings', icon: Ticket }
    );
  }

  if (user?.role === 'admin') {
    roleLinks.push(
      { name: 'Users & Organizers', path: '/admin/users', icon: Users },
      { name: 'All Temples', path: '/organizer/temples', icon: ShieldCheck },
      { name: 'All Bookings', path: '/organizer/bookings', icon: CalendarCheck }
    );
  }

  const links = [
    ...commonLinks,
    ...roleLinks,
    { name: 'Profile', path: '/profile', icon: User }
  ];

  return (
    <aside
      className={`fixed md:sticky top-[65px] left-0 h-[calc(100vh-65px)] w-64 glass border-r border-slate-800 transition-transform duration-300 z-30 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="p-5 flex flex-col h-full justify-between overflow-y-auto">
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 block mb-3">
              Navigation
            </span>
            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-indigo-600/15 text-amber-300 border border-indigo-500/30'
                          : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {user && (
            <div className="border-t border-slate-800/80 pt-4 px-3 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">
                Signed In As
              </span>
              <p className="text-sm font-semibold text-slate-200 truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
              {user.organizationName && (
                <p className="text-xs text-amber-400/90 truncate">{user.organizationName}</p>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-slate-800/80 pt-4 px-3 text-xs text-slate-500">
          DarshanEase Platform &bull; MERN
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
