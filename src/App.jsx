import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { BottomNav } from './components/common/BottomNav';
import { SearchPalette } from './components/common/SearchPalette';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { ReceiptModal } from './components/common/ReceiptModal';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { FeeOverviewPage } from './pages/student/FeeOverviewPage';
import { PaymentCheckoutPage } from './pages/student/PaymentCheckoutPage';
import { PaymentSuccessPage } from './pages/student/PaymentSuccessPage';
import { PaymentHistoryPage } from './pages/student/PaymentHistoryPage';
import { ReceiptsPage } from './pages/student/ReceiptsPage';
import { DueDatesPage } from './pages/student/DueDatesPage';
import { ScholarshipsPage } from './pages/student/ScholarshipsPage';
import { StudentNotificationsPage } from './pages/student/StudentNotificationsPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { StudentManagementPage } from './pages/admin/StudentManagementPage';
import { FeeManagementPage } from './pages/admin/FeeManagementPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { ScholarshipManagementPage } from './pages/admin/ScholarshipManagementPage';
import { PenaltyManagementPage } from './pages/admin/PenaltyManagementPage';
import { ReportsAnalyticsPage } from './pages/admin/ReportsAnalyticsPage';

// Shared Pages
import { ProfilePage } from './pages/shared/ProfilePage';
import { SettingsPage } from './pages/shared/SettingsPage';
import { AboutPage } from './pages/shared/AboutPage';
import { NotFoundPage } from './pages/shared/NotFoundPage';

export function App() {
  const { isAuthenticated, isStudent, isAdmin } = useAuth();
  const location = useLocation();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [globalReceipt, setGlobalReceipt] = useState(null);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  return (
    <div className="d-flex flex-column min-vh-100" style={{ background: 'var(--bg-dark-base)' }}>
      {/* Top Navbar on all non-pure auth pages */}
      {!isAuthPage && (
        <Navbar
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-fill pb-5 pb-lg-0">
        <Routes>
          {/* Default entry goes to Login as requested in Section 7 */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Student Portal Routes */}
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/fees" element={<FeeOverviewPage />} />
          <Route path="/student/payment" element={<PaymentCheckoutPage />} />
          <Route path="/student/payment-success" element={<PaymentSuccessPage />} />
          <Route path="/student/payments" element={<PaymentHistoryPage />} />
          <Route path="/student/receipts" element={<ReceiptsPage />} />
          <Route path="/student/due-dates" element={<DueDatesPage />} />
          <Route path="/student/scholarships" element={<ScholarshipsPage />} />
          <Route path="/student/notifications" element={<StudentNotificationsPage />} />

          {/* Admin Portal Routes */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<StudentManagementPage />} />
          <Route path="/admin/fees" element={<FeeManagementPage />} />
          <Route path="/admin/payments" element={<AdminPaymentsPage />} />
          <Route path="/admin/scholarships" element={<ScholarshipManagementPage />} />
          <Route path="/admin/penalties" element={<PenaltyManagementPage />} />
          <Route path="/admin/reports" element={<ReportsAnalyticsPage />} />

          {/* Shared Routes */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {/* Footer on non-auth screens */}
      {!isAuthPage && <Footer />}

      {/* Mobile Bottom Navigation */}
      {!isAuthPage && <BottomNav />}

      {/* Global Command Palette Search (Ctrl + K) */}
      <SearchPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectReceipt={(receipt) => setGlobalReceipt(receipt)}
      />

      {/* Notification Drawer */}
      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      {/* Global Receipt Modal */}
      <ReceiptModal
        receipt={globalReceipt}
        isOpen={Boolean(globalReceipt)}
        onClose={() => setGlobalReceipt(null)}
      />
    </div>
  );
}

export default App;
