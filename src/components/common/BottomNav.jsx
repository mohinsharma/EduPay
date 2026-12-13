import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  CreditCard,
  FileCheck,
  User,
  Users,
  BarChart3,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const BottomNav = () => {
  const { isStudent, isAdmin } = useAuth();

  if (!isStudent && !isAdmin) return null;

  const studentItems = [
    { to: '/student/dashboard', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/student/fees', icon: <Receipt size={20} />, label: 'Fees' },
    { to: '/student/payment', icon: <CreditCard size={22} />, label: 'Pay Now', highlight: true },
    { to: '/student/receipts', icon: <FileCheck size={20} />, label: 'Receipts' },
    { to: '/profile', icon: <User size={20} />, label: 'Profile' },
  ];

  const adminItems = [
    { to: '/admin/dashboard', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/admin/students', icon: <Users size={20} />, label: 'Students' },
    { to: '/admin/payments', icon: <CreditCard size={22} />, label: 'Ledger', highlight: true },
    { to: '/admin/fees', icon: <Layers size={20} />, label: 'Fees' },
    { to: '/admin/reports', icon: <BarChart3 size={20} />, label: 'Reports' },
  ];

  const items = isAdmin ? adminItems : studentItems;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="d-flex d-lg-none position-fixed bottom-0 start-0 w-100 justify-content-around align-items-center"
      style={{
        height: '68px',
        background: 'rgba(10, 10, 10, 0.96)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(200, 166, 70, 0.28)',
        zIndex: 900,
        padding: '0 6px env(safe-area-inset-bottom, 0px)',
      }}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          style={({ isActive }) => ({
            textDecoration: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: isActive ? '#D8B75C' : '#9CA9B8',
            fontSize: '0.68rem',
            fontWeight: isActive ? '700' : '500',
            position: 'relative',
            padding: '4px 8px',
            minWidth: '56px',
            whiteSpace: 'nowrap',
          })}
        >
          {({ isActive }) => (
            <>
              {item.highlight ? (
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'var(--gold-gradient)',
                    color: '#0A0A0A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '-26px',
                    boxShadow: '0 4px 18px rgba(200, 166, 70, 0.45)',
                    border: '2px solid #0A0A0A',
                  }}
                >
                  {item.icon}
                </div>
              ) : (
                <div style={{ color: isActive ? '#D8B75C' : '#9CA9B8' }}>{item.icon}</div>
              )}
              <span style={{ marginTop: item.highlight ? '2px' : '3px' }}>{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};
