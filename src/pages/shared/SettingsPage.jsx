import React, { useState, useEffect } from 'react';
import {
  Settings,
  Bell,
  Eye,
  Shield,
  Moon,
  Globe,
  Lock,
  LogOut,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { useToast } from '../../context/ToastContext';

export const SettingsPage = () => {
  const { logout, isStudent } = useAuth();
  const { resetDemoData } = useData();
  const { addToast } = useToast();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [receiptAutoDownload, setReceiptAutoDownload] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    return document.documentElement.getAttribute('data-reduced-motion') === 'true';
  });

  const toggleReducedMotion = (enabled) => {
    setReducedMotion(enabled);
    if (enabled) {
      document.documentElement.setAttribute('data-reduced-motion', 'true');
      addToast('Reduced motion enabled. Cinematic transitions minimized.');
    } else {
      document.documentElement.removeAttribute('data-reduced-motion');
      addToast('Full 60fps editorial animations active.');
    }
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Platform Preferences & System Settings"
        subtitle="Configure notifications, motion preferences, and database synchronization"
        breadcrumbs={[
          { label: isStudent ? 'Student Portal' : 'Admin Portal', link: isStudent ? '/student/dashboard' : '/admin/dashboard' },
          { label: 'Settings' }
        ]}
      />

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          {/* Notifications Preferences */}
          <div className="card-navy p-4 p-md-5 mb-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Bell size={20} color="#D8B75C" />
              <h4 className="editorial-heading mb-0" style={{ fontSize: '1.3rem' }}>
                Notification Preferences
              </h4>
            </div>

            <div className="d-flex flex-column gap-3">
              <div className="d-flex align-items-center justify-content-between p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)' }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#FFFDF8' }}>Email Fee Milestone Reminders</div>
                  <div style={{ fontSize: '0.78rem', color: '#9CA9B8' }}>Receive alerts 7 days prior to payment deadlines</div>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={e => setEmailAlerts(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: '#C8A646' }}
                />
              </div>

              <div className="d-flex align-items-center justify-content-between p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)' }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#FFFDF8' }}>Instant SMS Clearing Confirmations</div>
                  <div style={{ fontSize: '0.78rem', color: '#9CA9B8' }}>SMS dispatch upon successful payment receipt creation</div>
                </div>
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={e => setSmsAlerts(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: '#C8A646' }}
                />
              </div>
            </div>
          </div>

          {/* Accessibility & Motion */}
          <div className="card-navy p-4 p-md-5 mb-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Sparkles size={20} color="#D8B75C" />
              <h4 className="editorial-heading mb-0" style={{ fontSize: '1.3rem' }}>
                Motion & Accessibility Experience
              </h4>
            </div>

            <div className="d-flex align-items-center justify-content-between p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)' }}>
              <div>
                <div style={{ fontWeight: '600', color: '#FFFDF8' }}>Reduced Motion Mode</div>
                <div style={{ fontSize: '0.78rem', color: '#9CA9B8' }}>Disables editorial floating animations and large transitions</div>
              </div>
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={e => toggleReducedMotion(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: '#C8A646' }}
              />
            </div>
          </div>

          {/* DBMS Maintenance */}
          <div className="card-navy p-4 p-md-5">
            <div className="d-flex align-items-center gap-2 mb-3">
              <RotateCcw size={20} color="#D8B75C" />
              <h4 className="editorial-heading mb-0" style={{ fontSize: '1.3rem' }}>
                DBMS Seed State Maintenance
              </h4>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#CBD5E1', marginBottom: '1.5rem' }}>
              Reset the relational data store to initial seed values (8 standard students, exact balances of ₹7,40,000 assigned and ₹4,68,000 collected).
            </p>

            <button onClick={resetDemoData} className="btn-edupay-secondary">
              <RotateCcw size={16} />
              <span>Reset Database to Initial Seeds</span>
            </button>
          </div>
        </div>

        {/* Right Info Box */}
        <div className="col-12 col-lg-4">
          <div className="card-almond p-4 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Shield size={20} color="#151515" />
                <h5 style={{ fontFamily: 'var(--font-serif)', color: '#151515', fontWeight: '700', margin: 0 }}>
                  Security Guarantee
                </h5>
              </div>
              <p style={{ fontSize: '0.86rem', color: '#2C3E50', lineHeight: 1.5 }}>
                EDUPAY utilizes bank-grade 256-bit encryption for payment payload routing and immutable transactional hashing.
              </p>
            </div>

            <div className="pt-4 border-top mt-4" style={{ borderColor: 'rgba(21, 21, 21, 0.2)' }}>
              <button
                onClick={logout}
                className="btn-edupay-danger w-100 py-2 justify-content-center"
              >
                <LogOut size={16} />
                <span>Terminate Session (Logout)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
