import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Receipt, CreditCard, FileCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const BottomNav = () => {
  const { isStudent } = useAuth();

  if (!isStudent) return null;

  const items = [
    { to: '/student/dashboard', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/student/fees', icon: <Receipt size={20} />, label: 'Fees' },
    { to: '/student/payment', icon: <CreditCard size={22} />, label: 'Pay Now', highlight: true },
    { to: '/student/receipts', icon: <FileCheck size={20} />, label: 'Receipts' },
    { to: '/profile', icon: <User size={20} />, label: 'Profile' },
  ];

  return (
    <div
      className="d-flex d-lg-none position-fixed bottom-0 start-0 w-100 justify-content-around align-items-center"
      style={{
        height: '68px',
        background: 'rgba(7, 24, 45, 0.96)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(200, 166, 70, 0.25)',
        zIndex: 900,
        padding: '0 8px'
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
            fontSize: '0.72rem',
            fontWeight: isActive ? '700' : '500',
            position: 'relative',
            padding: '6px 12px'
          })}
        >
          {({ isActive }) => (
            <>
              {item.highlight ? (
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: 'var(--gold-gradient)',
                    color: '#0A0A0A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '-24px',
                    boxShadow: '0 4px 15px rgba(200, 166, 70, 0.4)',
                    border: '2px solid #0A0A0A'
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
    </div>
  );
};
