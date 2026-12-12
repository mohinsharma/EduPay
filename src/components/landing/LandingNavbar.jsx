import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, LogIn } from 'lucide-react';
import { EduPayLogo } from '../common/EduPayLogo';

/**
 * LandingNavbar — Minimal premium navigation for the landing page.
 * Transparent over hero, frosted glass after scrolling.
 * Separate from the authenticated Navbar.jsx used in the app.
 */
export const LandingNavbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setMobileOpen(false);
  }, []);

  const navLinks = [
    { label: 'Overview', id: 'overview' },
    { label: 'Platform', id: 'platform' },
    { label: 'Students', id: 'students' },
    { label: 'Payments', id: 'payments' },
    { label: 'Security', id: 'security' },
    { label: 'Database', id: 'database' },
  ];

  return (
    <>
      <nav className={`landing-nav${scrolled ? ' scrolled' : ''}`} role="navigation" aria-label="Main navigation">
        {/* Brand — Italian Renaissance E Logo */}
        <div style={{ flexShrink: 0, marginRight: '2.5rem' }}>
          <EduPayLogo variant="dark" size="md" isLink={true} />
        </div>

        {/* Center links — desktop */}
        <ul className="landing-nav-links" style={{ flex: 1 }}>
          {navLinks.map(link => (
            <li key={link.id}>
              <button
                onClick={() => scrollTo(link.id)}
                className="landing-nav-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: '1px solid rgba(200,166,70,0.25)',
              borderRadius: '6px',
              color: '#9CA9B8',
              padding: '6px 10px',
              cursor: 'pointer'
            }}
            className="d-md-none"
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
          >
            <div style={{ width: '18px', height: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <span style={{ display: 'block', height: '1px', background: 'currentColor', transition: 'all 0.2s' }} />
              <span style={{ display: 'block', height: '1px', background: 'currentColor', transition: 'all 0.2s', opacity: mobileOpen ? 0 : 1 }} />
              <span style={{ display: 'block', height: '1px', background: 'currentColor', transition: 'all 0.2s' }} />
            </div>
          </button>

          <Link
            to="/login"
            className="landing-nav-login"
            aria-label="Login to EduPay"
          >
            <LogIn size={14} />
            Login
          </Link>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="anim-fade-in d-md-none"
          style={{
            position: 'fixed',
            top: '72px',
            left: 0,
            right: 0,
            background: 'rgba(7, 26, 47, 0.98)',
            backdropFilter: 'blur(20px)',
            zIndex: 999,
            padding: '1.5rem var(--container-pad)',
            borderBottom: '1px solid rgba(200,166,70,0.15)'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {navLinks.map(link => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  padding: '0.85rem 1rem',
                  color: '#E6ECF4',
                  fontSize: '1rem',
                  fontWeight: '500',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
              >
                {link.label}
              </button>
            ))}
            <Link
              to="/login"
              className="btn-hero-primary"
              style={{ marginTop: '1rem', justifyContent: 'center' }}
            >
              <LogIn size={14} />
              Enter EduPay
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default LandingNavbar;
