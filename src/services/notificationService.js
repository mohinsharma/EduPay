/**
 * Notification Service - manages student and admin real-time alerts.
 */

export const notificationService = {
  getNotifications: (notificationsState, role, studentId) => {
    return notificationsState.filter(n => {
      if (n.target === 'ALL') return true;
      if (role === 'admin' && n.target === 'ADMIN') return true;
      if (role === 'student' && n.studentId === studentId) return true;
      return false;
    });
  },

  markAsRead: (notificationsState, notifId) => {
    return notificationsState.map(n => n.id === notifId ? { ...n, isRead: true } : n);
  },

  markAllAsRead: (notificationsState) => {
    return notificationsState.map(n => ({ ...n, isRead: true }));
  },

  addNotification: (notificationsState, notif) => {
    const newRecord = {
      id: `NOTIF-${Date.now().toString().slice(-4)}`,
      timestamp: 'Just now',
      isRead: false,
      ...notif
    };
    return [newRecord, ...notificationsState];
  }
};
