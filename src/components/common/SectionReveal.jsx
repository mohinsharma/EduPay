import React, { useEffect, useRef } from 'react';

/**
 * SectionReveal — wraps children with IntersectionObserver scroll reveal.
 * Adds .is-visible to trigger CSS transitions defined in animations.css.
 * Only triggers once; observer disconnects after first intersection.
 */
export const SectionReveal = ({
  children,
  className = '',
  variant = 'up', // 'up' | 'fade' | 'left' | 'right' | 'scale'
  delay = 0,      // ms delay before reveal
  threshold = 0.1,
  style = {},
  as: Tag = 'div',
  stagger = false,
}) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respect prefers-reduced-motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      el.classList.add('is-visible');
      return;
    }

    el.classList.add(`reveal-${variant}`);
    if (stagger) el.classList.add('reveal-children');

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (delay > 0) {
            setTimeout(() => el.classList.add('is-visible'), delay);
          } else {
            el.classList.add('is-visible');
          }
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [variant, delay, threshold, stagger]);

  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
};

export default SectionReveal;
