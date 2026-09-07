import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { BottomNav } from './components/common/BottomNav';
import { SearchPalette } from './components/common/SearchPalette';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { ReceiptModal } from './components/common/ReceiptModal';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { CustomCursor } from './components/common/CustomCursor';

// Public Marketing & Architecture Pages
import { LandingPage } from './pages/landing/LandingPage';
import { PlatformPage } from './pages/public/PlatformPage';
import { SecurityPage } from './pages/public/SecurityPage';
import { AboutPage } from './pages/shared/AboutPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';

// Protected Student Portal Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { FeeOverviewPage } from './pages/student/FeeOverviewPage';
import { PaymentCheckoutPage } from './pages/student/PaymentCheckoutPage';
import { PaymentSuccessPage } from './pages/student/PaymentSuccessPage';
import { PaymentHistoryPage } from './pages/student/PaymentHistoryPage';
import { ReceiptsPage } from './pages/student/ReceiptsPage';
import { DueDatesPage } from './pages/student/DueDatesPage';
import { ScholarshipsPage } from './pages/student/ScholarshipsPage';
import { StudentNotificationsPage } from './pages/student/StudentNotificationsPage';

// Protected Admin Portal Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { StudentManagementPage } from './pages/admin/StudentManagementPage';
import { FeeManagementPage } from './pages/admin/FeeManagementPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { ScholarshipManagementPage } from './pages/admin/ScholarshipManagementPage';
import { PenaltyManagementPage } from './pages/admin/PenaltyManagementPage';
import { ReportsAnalyticsPage } from './pages/admin/ReportsAnalyticsPage';

// Protected Shared Pages
import { ProfilePage } from './pages/shared/ProfilePage';
import { SettingsPage } from './pages/shared/SettingsPage';
import { NotFoundPage } from './pages/shared/NotFoundPage';

export function App() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [globalReceipt, setGlobalReceipt] = useState(null);

  // Check if current path is a public showcase / auth page
  const isPublicRoute =
    location.pathname === '/' ||
    location.pathname === '/platform' ||
    location.pathname === '/security' ||
    location.pathname === '/login' ||
    location.pathname === '/signup';

  const isErpRoute =
    location.pathname.startsWith('/student') ||
    location.pathname.startsWith('/admin') ||
    location.pathname === '/profile' ||
    location.pathname === '/settings';

  return (
    <div className="d-flex flex-column min-vh-100" style={{ background: 'var(--bg-dark-base)' }}>
      {/* Subtle Desktop Custom Cursor */}
      <CustomCursor />

      {/* Top ERP Navbar for authenticated application views */}
      {isErpRoute && isAuthenticated && (
        <Navbar
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
        />
      )}

      {/* Main Content Area */}
      <main className={`flex-fill ${isErpRoute ? 'pb-5 pb-lg-0' : ''}`}>
        <Routes>
          {/* PUBLIC ROUTES (No Authentication Required) */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/platform" element={<PlatformPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* PROTECTED STUDENT PORTAL ROUTES */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/fees"
            element={
              <ProtectedRoute requiredRole="student">
                <FeeOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/payment"
            element={
              <ProtectedRoute requiredRole="student">
                <PaymentCheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/payment-success"
            element={
              <ProtectedRoute requiredRole="student">
                <PaymentSuccessPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/payments"
            element={
              <ProtectedRoute requiredRole="student">
                <PaymentHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/receipts"
            element={
              <ProtectedRoute requiredRole="student">
                <ReceiptsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/due-dates"
            element={
              <ProtectedRoute requiredRole="student">
                <DueDatesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/scholarships"
            element={
              <ProtectedRoute requiredRole="student">
                <ScholarshipsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/notifications"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentNotificationsPage />
              </ProtectedRoute>
            }
          />

          {/* PROTECTED ADMIN PORTAL ROUTES */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute requiredRole="admin">
                <StudentManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/fees"
            element={
              <ProtectedRoute requiredRole="admin">
                <FeeManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminPaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/scholarships"
            element={
              <ProtectedRoute requiredRole="admin">
                <ScholarshipManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/penalties"
            element={
              <ProtectedRoute requiredRole="admin">
                <PenaltyManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute requiredRole="admin">
                <ReportsAnalyticsPage />
              </ProtectedRoute>
            }
          />

          {/* PROTECTED SHARED ROUTES */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {/* Authenticated ERP Footer */}
      {isErpRoute && isAuthenticated && <Footer />}

      {/* Mobile Bottom Navigation for ERP */}
      {isErpRoute && isAuthenticated && <BottomNav />}

      {/* Global Command Palette Search (Ctrl + K) for ERP */}
      {isErpRoute && isAuthenticated && (
        <SearchPalette
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onSelectReceipt={(receipt) => setGlobalReceipt(receipt)}
        />
      )}

      {/* Notification Drawer for ERP */}
      {isErpRoute && isAuthenticated && (
        <NotificationDrawer
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
        />
      )}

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
