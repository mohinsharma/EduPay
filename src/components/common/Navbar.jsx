import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  Shield,
  GraduationCap,
  Menu,
  X,
  CreditCard,
  FileText,
  Award,
  Calendar,
  Layers,
  Users,
  BarChart3,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export const Navbar = ({ onOpenSearch, onOpenNotifications }) => {
  const { currentUser, role, isStudent, isAdmin, switchRole, logout } = useAuth();
  const { notifications, resetDemoData } = useData();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Scroll effect for navbar elevation
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const unreadCount = notifications.filter(n => {
    if (n.isRead) return false;
    if (n.target === 'ALL') return true;
    if (isAdmin && n.target === 'ADMIN') return true;
    if (isStudent && n.studentId === currentUser?.id) return true;
    return false;
  }).length;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleRole = () => {
    const newRole = isStudent ? 'admin' : 'student';
    switchRole(newRole);
    navigate(newRole === 'admin' ? '/admin/dashboard' : '/student/dashboard');
  };

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard' },
    { to: '/student/fees', label: 'Fees' },
    { to: '/student/payment', label: 'Pay Now' },
    { to: '/student/payments', label: 'Payments' },
    { to: '/student/receipts', label: 'Receipts' },
    { to: '/student/scholarships', label: 'Scholarships' },
    { to: '/student/due-dates', label: 'Due Dates' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/students', label: 'Students' },
    { to: '/admin/fees', label: 'Fee Structures' },
    { to: '/admin/payments', label: 'Transactions' },
    { to: '/admin/scholarships', label: 'Scholarships' },
    { to: '/admin/penalties', label: 'Penalties' },
    { to: '/admin/reports', label: 'Reports' },
  ];

  const currentLinks = isStudent ? studentLinks : adminLinks;

  return (
    <>
      <nav
        style={{
          height: '76px',
          background: scrolled ? 'rgba(7, 24, 45, 0.95)' : 'rgba(11, 35, 65, 0.98)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(200, 166, 70, 0.22)',
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          transition: 'all 0.3s ease',
          boxShadow: scrolled ? '0 8px 30px rgba(0, 0, 0, 0.4)' : 'none'
        }}
        className="d-flex align-items-center justify-content-between px-3 px-lg-4"
      >
        {/* Left: EDUPAY Brand */}
        <div className="d-flex align-items-center gap-3">
          <Link
            to={isStudent ? '/student/dashboard' : '/admin/dashboard'}
            className="text-decoration-none d-flex align-items-center gap-2"
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #07182D 0%, #143A63 100%)',
                border: '1.5px solid #C8A646',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 15px rgba(200, 166, 70, 0.25)'
              }}
            >
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: '700', color: '#D8B75C' }}>
                E
              </span>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: '800', letterSpacing: '0.08em', color: '#FFFDF8' }}>
                EDU<span style={{ color: '#C8A646' }}>PAY</span>
              </div>
              <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', color: '#9CA9B8', textTransform: 'uppercase', marginTop: '-4px' }}>
                Apex University
              </div>
            </div>
          </Link>

          {/* Current Role Indicator Pill */}
          <div
            onClick={toggleRole}
            title="Click to quickly switch between Student & Admin view"
            style={{
              cursor: 'pointer',
              fontSize: '0.72rem',
              fontWeight: '700',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              padding: '0.25rem 0.65rem',
              borderRadius: '20px',
              background: isStudent ? 'rgba(56, 189, 248, 0.12)' : 'rgba(200, 166, 70, 0.15)',
              border: `1px solid ${isStudent ? 'rgba(56, 189, 248, 0.35)' : 'rgba(200, 166, 70, 0.4)'}`,
              color: isStudent ? '#38BDF8' : '#D8B75C',
              display: 'none'
            }}
            className="d-md-flex align-items-center gap-1 hover-lift-sm"
          >
            {isStudent ? <GraduationCap size={12} /> : <Shield size={12} />}
            <span>{isStudent ? 'STUDENT PORTAL' : 'ADMIN PORTAL'}</span>
            <span style={{ fontSize: '0.6rem', opacity: 0.7, marginLeft: '3px' }}>⇄</span>
          </div>
        </div>

        {/* Center: Desktop Navigation Links */}
        <div className="d-none d-lg-flex align-items-center gap-1">
          {currentLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              style={({ isActive }) => ({
                textDecoration: 'none',
                color: isActive ? '#FFFDF8' : '#9CA9B8',
                fontWeight: isActive ? '600' : '500',
                fontSize: '0.88rem',
                letterSpacing: '0.02em',
                padding: '0.6rem 0.95rem',
                position: 'relative',
                transition: 'all 0.25s ease',
                display: 'inline-block'
              })}
              className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link-hover'}
            >
              {({ isActive }) => (
                <>
                  <span>{link.label}</span>
                  {isActive && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '2px',
                        left: '15%',
                        width: '70%',
                        height: '2px',
                        background: 'linear-gradient(90deg, #C8A646, #D8B75C)',
                        borderRadius: '2px',
                        boxShadow: '0 0 8px rgba(200, 166, 70, 0.8)'
                      }}
                      className="anim-fade-in"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right: Actions & User Controls */}
        <div className="d-flex align-items-center gap-2">
          {/* Search Trigger Button */}
          <button
            onClick={onOpenSearch}
            className="btn-icon-gold"
            title="Search Platform (Ctrl + K)"
            aria-label="Global Search"
          >
            <Search size={18} />
          </button>

          {/* Notification Bell */}
          <button
            onClick={onOpenNotifications}
            className="btn-icon-gold position-relative"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '6px',
                  right: '6px',
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  background: '#C8A646',
                  boxShadow: '0 0 8px #C8A646'
                }}
              />
            )}
          </button>

          {/* User Profile Dropdown */}
          <div className="position-relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              style={{
                background: 'rgba(14, 43, 79, 0.7)',
                border: '1px solid rgba(200, 166, 70, 0.25)',
                borderRadius: '8px',
                padding: '4px 10px 4px 6px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                color: '#FFFDF8',
                transition: 'all 0.2s ease'
              }}
              className="hover-lift-sm"
              aria-label="User profile menu"
            >
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={currentUser?.name || 'User'}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  objectFit: 'cover',
                  border: '1px solid #C8A646'
                }}
              />
              <div className="text-start d-none d-sm-block">
                <div style={{ fontSize: '0.82rem', fontWeight: '600', lineHeight: 1.2, maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {currentUser?.name?.split(' ')[0] || 'User'}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#C8A646', textTransform: 'capitalize' }}>
                  {role}
                </div>
              </div>
            </button>

            {/* Dropdown Menu */}
            {userMenuOpen && (
              <div
                className="anim-fade-in-down"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: '240px',
                  background: '#07182D',
                  border: '1px solid rgba(200, 166, 70, 0.3)',
                  borderRadius: '10px',
                  padding: '8px',
                  boxShadow: '0 12px 35px rgba(0, 0, 0, 0.6), 0 0 20px rgba(200, 166, 70, 0.15)',
                  zIndex: 1100
                }}
              >
                {/* Header in dropdown */}
                <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(200, 166, 70, 0.15)' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#FFFDF8' }}>
                    {currentUser?.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#9CA9B8', wordBreak: 'break-all' }}>
                    {currentUser?.email}
                  </div>
                  <div style={{ marginTop: '4px' }}>
                    <span className={`badge-status ${isAdmin ? 'badge-status-neutral' : 'badge-gold'}`} style={{ fontSize: '0.65rem' }}>
                      {isAdmin ? 'ADMINISTRATOR' : `ROLL: ${currentUser?.rollNo || 'CS2024001'}`}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div style={{ padding: '6px 0' }}>
                  <Link
                    to="/profile"
                    className="dropdown-item-edupay"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      color: '#E6ECF4',
                      textDecoration: 'none',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      transition: 'background 0.2s'
                    }}
                  >
                    <User size={15} color="#C8A646" /> Profile
                  </Link>
                  <Link
                    to="/settings"
                    className="dropdown-item-edupay"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      color: '#E6ECF4',
                      textDecoration: 'none',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      transition: 'background 0.2s'
                    }}
                  >
                    <Settings size={15} color="#C8A646" /> Settings
                  </Link>
                  <button
                    onClick={toggleRole}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'none',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      color: '#D8B75C',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                    className="dropdown-item-edupay"
                  >
                    {isStudent ? <Shield size={15} /> : <GraduationCap size={15} />}
                    Switch to {isStudent ? 'Admin' : 'Student'} View
                  </button>
                  <button
                    onClick={resetDemoData}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'none',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      color: '#9CA9B8',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                    className="dropdown-item-edupay"
                  >
                    <RotateCcw size={15} /> Reset Demo Data
                  </button>
                </div>

                <div style={{ borderTop: '1px solid rgba(200, 166, 70, 0.15)', paddingTop: '6px' }}>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'none',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      color: '#EF4444',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn-icon-gold d-lg-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          className="anim-fade-in d-lg-none"
          style={{
            position: 'fixed',
            top: '76px',
            left: 0,
            width: '100%',
            height: 'calc(100vh - 76px)',
            background: 'rgba(7, 24, 45, 0.98)',
            backdropFilter: 'blur(20px)',
            zIndex: 999,
            padding: '24px 20px',
            overflowY: 'auto'
          }}
        >
          <div className="d-flex flex-column gap-2 mb-4">
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C8A646', marginBottom: '8px' }}>
              {isStudent ? 'Student Portal' : 'Admin Portal'}
            </div>
            {currentLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                style={({ isActive }) => ({
                  textDecoration: 'none',
                  color: isActive ? '#C8A646' : '#FFFDF8',
                  background: isActive ? 'rgba(200, 166, 70, 0.12)' : 'rgba(14, 43, 79, 0.5)',
                  border: `1px solid ${isActive ? 'rgba(200, 166, 70, 0.4)' : 'rgba(200, 166, 70, 0.1)'}`,
                  padding: '12px 16px',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                })}
              >
                <span>{link.label}</span>
                <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>→</span>
              </NavLink>
            ))}
          </div>

          {/* Switch Portal button in mobile drawer */}
          <button
            onClick={toggleRole}
            className="btn-edupay-secondary w-100 mb-3"
          >
            {isStudent ? <Shield size={16} /> : <GraduationCap size={16} />}
            Switch to {isStudent ? 'Admin' : 'Student'} Portal
          </button>

          <button
            onClick={handleLogout}
            className="btn-edupay-danger w-100"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      )}
    </>
  );
};
