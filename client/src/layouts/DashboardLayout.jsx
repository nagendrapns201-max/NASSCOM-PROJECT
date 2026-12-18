import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100">
      <Navbar onToggleSidebar={user ? toggleSidebar : null} />

      <div className="flex flex-1 relative">
        {user && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}

        {user && sidebarOpen && (
          <div
            onClick={toggleSidebar}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-20 md:hidden"
          ></div>
        )}

        <main className="flex-1 p-5 sm:p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
