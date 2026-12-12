import React, { useState, useEffect } from 'react';
import { EduPayLogo } from '../common/EduPayLogo';

/**
 * LoadingScreen — Premium cinematic loading screen for the landing page.
 * Shows only once per session.
 */
export const LoadingScreen = ({ onComplete }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Total loading time: ~1.2 seconds
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 1200);

    const completeTimer = setTimeout(() => {
      onComplete?.();
    }, 1700);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className={`loading-screen${isExiting ? ' exit' : ''}`} aria-hidden="true">
      {/* Logo — Italian Renaissance E */}
      <div className="loading-logo">
        <EduPayLogo variant="dark" size="lg" animated={true} isLink={false} />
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
