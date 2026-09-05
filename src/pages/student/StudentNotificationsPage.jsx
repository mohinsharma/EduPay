import React from 'react';
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  Info,
  Check,
  Clock,
  Trash2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';

export const StudentNotificationsPage = () => {
  const { currentUser } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useData();

  const userNotifs = notifications.filter(n => {
    if (n.target === 'ALL') return true;
    if (n.studentId === currentUser?.id) return true;
    return false;
  });

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Notification & Alert Center"
        subtitle="Real-time institutional communications, fee milestones, and receipt alerts"
        breadcrumbs={[
          { label: 'Student Portal', link: '/student/dashboard' },
          { label: 'Notifications' }
        ]}
        actions={
          <button onClick={markAllNotificationsRead} className="btn-edupay-secondary">
            <Check size={16} />
            <span>Mark All as Read</span>
          </button>
        }
      />

      <div className="card-navy p-4">
        {userNotifs.length === 0 ? (
          <div className="text-center py-5" style={{ color: '#9CA9B8' }}>
            <Bell size={48} color="#4A5B6E" className="mx-auto mb-3" />
            <h4 className="editorial-heading" style={{ fontSize: '1.3rem' }}>
              No Notifications Found
            </h4>
            <p style={{ margin: 0 }}>You are completely up to date with all campus announcements.</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {userNotifs.map(n => {
              let icon = <Info size={20} color="#38BDF8" />;
              let borderColor = 'rgba(200, 166, 70, 0.2)';
              if (n.type === 'ALERT') {
                icon = <AlertCircle size={20} color="#F59E0B" />;
                borderColor = 'rgba(245, 158, 11, 0.35)';
              } else if (n.type === 'SUCCESS') {
                icon = <CheckCircle2 size={20} color="#10B981" />;
                borderColor = 'rgba(16, 185, 129, 0.35)';
              }

              return (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  style={{
                    background: n.isRead ? 'rgba(7, 24, 45, 0.5)' : 'rgba(20, 58, 99, 0.6)',
                    border: `1px solid ${borderColor}`,
                    borderRadius: '12px',
                    padding: '18px 20px',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                  className="hover-lift-sm"
                >
                  {!n.isRead && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        background: '#C8A646',
                        color: '#07182D',
                        padding: '2px 8px',
                        borderRadius: '20px'
                      }}
                    >
                      NEW
                    </span>
                  )}

                  <div className="d-flex align-items-start gap-3">
                    <div className="pt-1">{icon}</div>
                    <div className="flex-fill">
                      <h5 style={{ color: '#FFFDF8', fontWeight: '700', fontSize: '1.05rem', margin: '0 0 6px 0' }}>
                        {n.title}
                      </h5>
                      <p style={{ color: '#CBD5E1', fontSize: '0.9rem', margin: '0 0 8px 0', lineHeight: 1.5 }}>
                        {n.message}
                      </p>
                      <div className="d-flex align-items-center gap-3" style={{ fontSize: '0.78rem', color: '#9CA9B8' }}>
                        <span className="d-flex align-items-center gap-1">
                          <Clock size={13} /> {n.timestamp}
                        </span>
                        <span>•</span>
                        <span>Official Bursar Dispatch</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
