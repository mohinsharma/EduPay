import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Award, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer
      style={{
        background: '#040F1E',
        borderTop: '1px solid rgba(200, 166, 70, 0.2)',
        color: '#9CA9B8',
        padding: '3rem 1.5rem 2rem 1.5rem',
        marginTop: 'auto'
      }}
      className="no-print"
    >
      <div className="container-xl">
        <div className="row g-4 mb-4">
          <div className="col-12 col-md-5">
            <div className="d-flex align-items-center gap-2 mb-2">
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #07182D 0%, #143A63 100%)',
                  border: '1px solid #C8A646',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D8B75C',
                  fontWeight: '700',
                  fontSize: '1.1rem'
                }}
              >
                E
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: '800', letterSpacing: '0.08em', color: '#FFFDF8' }}>
                EDU<span style={{ color: '#C8A646' }}>PAY</span>
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', maxWidth: '380px', lineHeight: 1.6, color: '#9CA9B8' }}>
              Next-generation university fee & payment governance system. Delivering real-time transparency, automated reconciliation, and seamless student checkout.
            </p>
            <div className="d-flex align-items-center gap-3 mt-3">
              <div className="d-flex align-items-center gap-1" style={{ fontSize: '0.78rem', color: '#D8B75C' }}>
                <ShieldCheck size={14} /> 256-Bit SSL Encrypted
              </div>
              <div className="d-flex align-items-center gap-1" style={{ fontSize: '0.78rem', color: '#D8B75C' }}>
                <Lock size={14} /> RBI / NPCI Compliant Gateway
              </div>
            </div>
          </div>

          <div className="col-6 col-md-2 offset-md-1">
            <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#D8B75C', marginBottom: '1rem' }}>
              Portal Modules
            </div>
            <ul className="list-unstyled d-flex flex-column gap-2" style={{ fontSize: '0.86rem' }}>
              <li><Link to="/student/dashboard" style={{ color: '#9CA9B8', textDecoration: 'none' }} className="hover-gold">Student Dashboard</Link></li>
              <li><Link to="/student/fees" style={{ color: '#9CA9B8', textDecoration: 'none' }} className="hover-gold">Fee Overview</Link></li>
              <li><Link to="/student/payment" style={{ color: '#9CA9B8', textDecoration: 'none' }} className="hover-gold">Online Checkout</Link></li>
              <li><Link to="/student/receipts" style={{ color: '#9CA9B8', textDecoration: 'none' }} className="hover-gold">E-Receipts</Link></li>
              <li><Link to="/student/scholarships" style={{ color: '#9CA9B8', textDecoration: 'none' }} className="hover-gold">Scholarships</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-2">
            <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#D8B75C', marginBottom: '1rem' }}>
              Administration
            </div>
            <ul className="list-unstyled d-flex flex-column gap-2" style={{ fontSize: '0.86rem' }}>
              <li><Link to="/admin/dashboard" style={{ color: '#9CA9B8', textDecoration: 'none' }}>Admin Overview</Link></li>
              <li><Link to="/admin/students" style={{ color: '#9CA9B8', textDecoration: 'none' }}>Student Registry</Link></li>
              <li><Link to="/admin/fees" style={{ color: '#9CA9B8', textDecoration: 'none' }}>Fee Structures</Link></li>
              <li><Link to="/admin/reports" style={{ color: '#9CA9B8', textDecoration: 'none' }}>DBMS Financial Audit</Link></li>
              <li><Link to="/admin/penalties" style={{ color: '#9CA9B8', textDecoration: 'none' }}>Late Surcharges</Link></li>
            </ul>
          </div>

          <div className="col-12 col-md-2">
            <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#D8B75C', marginBottom: '1rem' }}>
              Institutional Info
            </div>
            <div style={{ fontSize: '0.84rem', lineHeight: 1.5, color: '#9CA9B8' }}>
              Apex University Central Campus<br />
              Accounts & Bursar Wing<br />
              <span style={{ color: '#D8B75C' }}>bursar@apexuniv.edu</span><br />
              +91 (080) 4192-8800
            </div>
          </div>
        </div>

        <hr className="gold-divider-subtle my-3" />

        <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2" style={{ fontSize: '0.78rem' }}>
          <div>
            © 2026 Apex University EDUPAY System. All rights reserved.
          </div>
          <div className="d-flex align-items-center gap-3">
            <Link to="/about" style={{ color: '#9CA9B8', textDecoration: 'none' }}>About System</Link>
            <Link to="/settings" style={{ color: '#9CA9B8', textDecoration: 'none' }}>Security & Terms</Link>
            <span style={{ color: '#D8B75C' }}>DBMS + React.js Production Prototype</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
