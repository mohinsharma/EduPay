import React, { useState, useEffect } from 'react';

/**
 * LoadingScreen — Premium cinematic loading screen for the landing page.
 * Shows only once per session.
 */
export const LoadingScreen = ({ onComplete }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Total loading time: ~1.4 seconds
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 1400);

    const completeTimer = setTimeout(() => {
      onComplete?.();
    }, 2000);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className={`loading-screen${isExiting ? ' exit' : ''}`} aria-hidden="true">
      {/* Logo */}
      <div className="loading-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0B2341 0%, #12395C 100%)',
            border: '1.5px solid #C8A646',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(200, 166, 70, 0.3)'
          }}>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: '700', color: '#D8B75C' }}>
              E
            </span>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: '800', letterSpacing: '0.08em', color: '#FFFDF8' }}>
              EDU<span style={{ color: '#C8A646' }}>PAY</span>
            </div>
            <div style={{ fontSize: '0.6rem', letterSpacing: '0.2em', color: 'rgba(156,169,184,0.7)', textTransform: 'uppercase' }}>
              Apex University
            </div>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="loading-bar-track">
        <div className="loading-bar-fill" />
      </div>

      {/* Tagline */}
      <p style={{
        fontFamily: 'var(--font-sans)',
        fontSize: '0.7rem',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        color: 'rgba(156,169,184,0.5)',
        animationDelay: '0.3s'
      }}
        className="anim-fade-in"
      >
        Smarter Payments. Simpler Education.
      </p>
    </div>
  );
};

export default LoadingScreen;
