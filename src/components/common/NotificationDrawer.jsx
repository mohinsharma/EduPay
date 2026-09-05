import React from 'react';
import { X, Check, Bell, AlertCircle, CheckCircle2, Info, ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const NotificationDrawer = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useData();
  const { role, currentUser } = useAuth();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const userNotifs = notifications.filter(n => {
    if (n.target === 'ALL') return true;
    if (role === 'admin' && n.target === 'ADMIN') return true;
    if (role === 'student' && n.studentId === currentUser?.id) return true;
    return false;
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(4, 15, 30, 0.75)',
        backdropFilter: 'blur(8px)',
        zIndex: 2000,
        display: 'flex',
        justifyContent: 'flex-end'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          height: '100%',
          background: '#07182D',
          borderLeft: '1px solid rgba(200, 166, 70, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 40px rgba(0, 0, 0, 0.8)'
        }}
        className="anim-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid rgba(200, 166, 70, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#0B2341'
          }}
        >
          <div className="d-flex align-items-center gap-2">
            <Bell size={20} color="#D8B75C" />
            <h5 className="mb-0" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: '#FFFDF8' }}>
              Notifications & Alerts
            </h5>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#9CA9B8', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Action bar */}
        <div
          style={{
            padding: '10px 24px',
            borderBottom: '1px solid rgba(200, 166, 70, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.8rem'
          }}
        >
          <span style={{ color: '#9CA9B8' }}>{userNotifs.length} total alerts</span>
          <button
            onClick={markAllNotificationsRead}
            style={{
              background: 'none',
              border: 'none',
              color: '#D8B75C',
              cursor: 'pointer',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Check size={14} /> Mark all read
          </button>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }} className="d-flex flex-column gap-3">
          {userNotifs.length === 0 ? (
            <div className="text-center py-5" style={{ color: '#9CA9B8' }}>
              <Bell size={36} color="#4A5B6E" className="mb-2" />
              <p>No new notifications right now.</p>
            </div>
          ) : (
            userNotifs.map(n => {
              let icon = <Info size={16} color="#38BDF8" />;
              let borderColor = 'rgba(200, 166, 70, 0.2)';
              if (n.type === 'ALERT') {
                icon = <AlertCircle size={16} color="#F59E0B" />;
                borderColor = 'rgba(245, 158, 11, 0.35)';
              } else if (n.type === 'SUCCESS') {
                icon = <CheckCircle2 size={16} color="#10B981" />;
                borderColor = 'rgba(16, 185, 129, 0.35)';
              }

              return (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  style={{
                    background: n.isRead ? 'rgba(11, 35, 65, 0.4)' : 'rgba(20, 58, 99, 0.65)',
                    border: `1px solid ${borderColor}`,
                    borderRadius: '10px',
                    padding: '14px',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.2s ease'
                  }}
                  className="hover-lift-sm"
                >
                  {!n.isRead && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#C8A646',
                        boxShadow: '0 0 6px #C8A646'
                      }}
                    />
                  )}
                  <div className="d-flex align-items-center gap-2 mb-1">
                    {icon}
                    <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#FFFDF8', paddingRight: '12px' }}>
                      {n.title}
                    </div>
                  </div>
                  <p style={{ fontSize: '0.84rem', color: '#CBD5E1', marginBottom: '8px', lineHeight: 1.4 }}>
                    {n.message}
                  </p>
                  <div style={{ fontSize: '0.72rem', color: '#9CA9B8' }}>
                    {n.timestamp}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid rgba(200, 166, 70, 0.2)',
            background: '#0B2341'
          }}
        >
          <button
            onClick={() => {
              onClose();
              navigate('/student/notifications');
            }}
            className="btn-edupay-secondary w-100"
            style={{ fontSize: '0.85rem' }}
          >
            <span>View Notification Center</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
