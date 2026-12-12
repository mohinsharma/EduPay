import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { EduPayLogo } from '../../../components/common/EduPayLogo';

export const LandingFooter = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      style={{
        background: '#040E1B',
        borderTop: '1px solid rgba(200, 166, 70, 0.2)',
        color: '#9CA9B8',
        fontFamily: 'var(--font-sans)',
        paddingTop: '4rem',
        paddingBottom: '2.5rem'
      }}
    >
      <div className="landing-container">
        <div className="row g-4 mb-5">
          
          {/* Col 1: Brand & Identity */}
          <div className="col-12 col-lg-4">
            <div className="mb-3">
              <EduPayLogo variant="dark" size="md" isLink={true} />
            </div>

            <p style={{ fontSize: '0.88rem', color: '#9CA9B8', lineHeight: 1.6, maxWidth: '320px', marginBottom: '1.5rem' }}>
              Next-generation institutional fee management, payment processing, and relational DBMS architecture for modern universities.
            </p>

            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
              <span>Academic Engineering Prototype • University Finance</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="col-6 col-md-3 col-lg-2">
            <div style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#D8B75C', marginBottom: '1.25rem' }}>
              Navigation
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                <a href="#overview" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem', transition: 'color 0.2s' }}>
                  Overview
                </a>
              </li>
              <li>
                <Link to="/platform" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem', transition: 'color 0.2s' }}>
                  Platform
                </Link>
              </li>
              <li>
                <Link to="/security" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem', transition: 'color 0.2s' }}>
                  Security
                </Link>
              </li>
              <li>
                <Link to="/about" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem', transition: 'color 0.2s' }}>
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Product & Portals */}
          <div className="col-6 col-md-3 col-lg-2">
            <div style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#D8B75C', marginBottom: '1.25rem' }}>
              Product
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                <a href="#students" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem' }}>
                  Student
                </a>
              </li>
              <li>
                <a href="#admin" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem' }}>
                  Admin
                </a>
              </li>
              <li>
                <a href="#payments" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem' }}>
                  Payments
                </a>
              </li>
              <li>
                <a href="#database" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem' }}>
                  Fees & Database
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Account */}
          <div className="col-6 col-md-3 col-lg-2">
            <div style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#D8B75C', marginBottom: '1.25rem' }}>
              Account
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                <Link to="/login" style={{ color: '#D8B75C', textDecoration: 'none', fontSize: '0.86rem', fontWeight: '600' }}>
                  Portal Login →
                </Link>
              </li>
              <li>
                <Link to="/signup" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.86rem' }}>
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Legal */}
          <div className="col-6 col-md-3 col-lg-2">
            <div style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#D8B75C', marginBottom: '1.25rem' }}>
              Governance
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                <span style={{ color: '#9CA9B8', fontSize: '0.86rem' }}>Privacy Policy</span>
              </li>
              <li>
                <span style={{ color: '#9CA9B8', fontSize: '0.86rem' }}>Terms of Service</span>
              </li>
              <li>
                <span style={{ color: '#9CA9B8', fontSize: '0.86rem' }}>DBMS Audit Logs</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom divider & copyright */}
        <div
          style={{
            borderTop: '1px solid rgba(200, 166, 70, 0.12)',
            paddingTop: '2rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            fontSize: '0.78rem',
            color: '#64748B'
          }}
        >
          <div>
            © 2026 EDUPAY. All rights reserved. EduPay Institutional Financial Systems.
          </div>

          <button
            onClick={scrollToTop}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#D8B75C',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.8rem',
              fontWeight: '600'
            }}
          >
            <span>Back to top</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
