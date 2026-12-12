import React, { useEffect, useState, useRef } from 'react';

/**
 * CustomCursor — Desktop-only subtle gold magnetic trailing cursor dot.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export const CustomCursor = () => {
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const cursorRef = useRef(null);
  const trailingRef = useRef(null);

  useEffect(() => {
    // Check if device is desktop and doesn't prefer reduced motion
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLargeScreen = window.innerWidth > 992;

    if (hasTouch || prefersReduced || !isLargeScreen) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let trailingX = -100;
    let trailingY = -100;
    let rafId;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      // Check if hovering interactive element
      const target = e.target;
      const isInteractive = target?.closest('a, button, input, select, textarea, [role="button"], .hover-lift, .exp-card, .financial-metric');
      setHovered(Boolean(isInteractive));
    };

    const onMouseDown = () => setClicked(true);
    const onMouseUp = () => setClicked(false);

    const animateTrailing = () => {
      // Smooth interpolation for trailing glow
      trailingX += (mouseX - trailingX) * 0.2;
      trailingY += (mouseY - trailingY) * 0.2;

      if (trailingRef.current) {
        trailingRef.current.style.transform = `translate3d(${trailingX}px, ${trailingY}px, 0)`;
      }
      rafId = requestAnimationFrame(animateTrailing);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    rafId = requestAnimationFrame(animateTrailing);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Small exact cursor dot */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '8px',
          height: '8px',
          marginLeft: '-4px',
          marginTop: '-4px',
          borderRadius: '50%',
          backgroundColor: '#C8A646',
          pointerEvents: 'none',
          zIndex: 99999,
          transition: 'transform 0.04s ease-out, width 0.2s, height 0.2s',
          transform: 'translate3d(-100px, -100px, 0)'
        }}
      />

      {/* Trailing larger ring */}
      <div
        ref={trailingRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: hovered ? '40px' : '24px',
          height: hovered ? '40px' : '24px',
          marginLeft: hovered ? '-20px' : '-12px',
          marginTop: hovered ? '-20px' : '-12px',
          borderRadius: '50%',
          border: '1.5px solid rgba(200, 166, 70, 0.45)',
          background: hovered ? 'rgba(200, 166, 70, 0.08)' : 'transparent',
          pointerEvents: 'none',
          zIndex: 99998,
          transition: 'width 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), height 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.2s, border-color 0.2s',
          transform: 'translate3d(-100px, -100px, 0)'
        }}
      />
    </>
  );
};

export default CustomCursor;
