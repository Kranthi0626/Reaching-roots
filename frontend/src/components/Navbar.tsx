import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Menu, X, Sprout, LogOut, LayoutDashboard, Upload, History, Shield, Wrench, Download } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors hover:text-green-600 ${isActive ? 'text-green-600 font-semibold' : 'text-gray-700'}`;

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 text-green-700 font-bold text-lg">
          <Sprout className="h-6 w-6" />
          <span>Reaching Roots</span>
        </NavLink>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          <NavLink to="/" className={linkClass}>Home</NavLink>
          <NavLink to="/contact" className={linkClass}>Contact Us</NavLink>

          {!isAuthenticated && (
            <>
              <NavLink to="/login" className={linkClass}>Volunteer Sign In</NavLink>
              <NavLink to="/signup">
                <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">Volunteer Sign Up</Button>
              </NavLink>
            </>
          )}

          {isAuthenticated && !isAdmin && (
            <>
              <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
              <NavLink to="/upload" className={linkClass}>Upload Report</NavLink>
              <NavLink to="/my-uploads" className={linkClass}>My Uploads</NavLink>
              <NavLink to="/assigned-villages" className={linkClass}>Assigned Villages</NavLink>
              <Button size="sm" variant="outline" onClick={handleLogout} className="flex items-center gap-1">
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <>
              <NavLink to="/admin/dashboard" className={linkClass}>
                <span className="flex items-center gap-1"><LayoutDashboard className="h-4 w-4" /> Dashboard</span>
              </NavLink>
              <NavLink to="/vle-register" className={linkClass}>Add VLE</NavLink>
              <NavLink to="/machine-allocate" className={linkClass}>Machines</NavLink>
              <NavLink to="/machine-maintenance" className={linkClass}>
                <span className="flex items-center gap-1"><Wrench className="h-4 w-4" /> Maintenance</span>
              </NavLink>
              <NavLink to="/export" className={linkClass}>
                <span className="flex items-center gap-1"><Download className="h-4 w-4" /> Export</span>
              </NavLink>
              <Button size="sm" variant="outline" onClick={handleLogout} className="flex items-center gap-1 border-red-300 text-red-600 hover:bg-red-50">
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-3 bg-white border-t border-gray-100">
          <NavLink to="/" className={linkClass} onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/contact" className={linkClass} onClick={() => setMenuOpen(false)}>Contact</NavLink>

          {!isAuthenticated && (
            <>
              <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>Volunteer Sign In</NavLink>
              <NavLink to="/signup" className={linkClass} onClick={() => setMenuOpen(false)}>Sign Up</NavLink>
            </>
          )}

          {isAuthenticated && !isAdmin && (
            <>
              <NavLink to="/dashboard" className={linkClass} onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
              <NavLink to="/upload" className={linkClass} onClick={() => setMenuOpen(false)}>Upload Report</NavLink>
              <NavLink to="/my-uploads" className={linkClass} onClick={() => setMenuOpen(false)}>My Uploads</NavLink>
              <NavLink to="/assigned-villages" className={linkClass} onClick={() => setMenuOpen(false)}>Assigned Villages</NavLink>
              <button className="text-left text-red-600 text-sm font-medium" onClick={handleLogout}>Logout</button>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <>
              <NavLink to="/admin/dashboard" className={linkClass} onClick={() => setMenuOpen(false)}>Admin Dashboard</NavLink>
              <NavLink to="/vle-register" className={linkClass} onClick={() => setMenuOpen(false)}>Add VLE</NavLink>
              <NavLink to="/machine-maintenance" className={linkClass} onClick={() => setMenuOpen(false)}>Maintenance</NavLink>
              <NavLink to="/export" className={linkClass} onClick={() => setMenuOpen(false)}>Export</NavLink>
              <button className="text-left text-red-600 text-sm font-medium" onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

