import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LogIn, Sparkles } from 'lucide-react';
import { SectionReveal } from '../../../components/common/SectionReveal';

export const FinalCTASection = () => {
  return (
    <section
      className="landing-section position-relative overflow-hidden py-5"
      id="cta"
      style={{
        background: '#0A0A0A',
        borderTop: '1px solid rgba(200, 166, 70, 0.2)',
        minHeight: '480px',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      {/* Background ambient radial glow */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '700px',
          height: '700px',
          background: 'radial-gradient(circle, rgba(200, 166, 70, 0.08) 0%, transparent 65%)',
          pointerEvents: 'none'
        }}
      />

      <div className="landing-container text-center position-relative py-5" style={{ zIndex: 2, maxWidth: '840px', margin: '0 auto' }}>
        <SectionReveal variant="up">
          <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-4" style={{ background: 'rgba(200, 166, 70, 0.12)', border: '1px solid rgba(200, 166, 70, 0.3)' }}>
            <Sparkles size={14} color="#D8B75C" />
            <span style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.12em', color: '#D8B75C', textTransform: 'uppercase' }}>
              Institutional Transformation
            </span>
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.5rem, 5.5vw, 4.5rem)',
              fontWeight: '400',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: '#FFFDF8',
              marginBottom: '1.5rem'
            }}
          >
            THE FUTURE OF<br />
            <span style={{ color: '#D8B75C', fontStyle: 'italic' }}>EDUCATIONAL PAYMENTS</span><br />
            IS CLEAR.
          </h2>

          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(1.05rem, 1.6vw, 1.25rem)',
              color: '#CBD5E1',
              maxWidth: '620px',
              margin: '0 auto 2.5rem',
              lineHeight: 1.6
            }}
          >
            Bring fees, payments, scholarships, receipts and complete financial visibility together in one unified institutional platform.
          </p>

          {/* Action Buttons */}
          <div className="d-flex flex-wrap items-center justify-content-center gap-3">
            <Link
              to="/login"
              className="btn-hero-primary"
              id="cta-explore-btn"
              style={{ padding: '0.95rem 2rem', fontSize: '1rem' }}
            >
              <span>Explore EduPay</span>
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/login"
              className="btn-hero-secondary"
              id="cta-login-btn"
              style={{ padding: '0.95rem 2rem', fontSize: '1rem', textDecoration: 'none' }}
            >
              <LogIn size={18} />
              <span>Login</span>
            </Link>
          </div>

          <div style={{ marginTop: '2.5rem', fontSize: '0.82rem', color: '#9CA9B8' }}>
            <span>Protected institutional portal. Authentication required for ERP operations.</span>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
};

export default FinalCTASection;
