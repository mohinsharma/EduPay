import React, { useState, useEffect, useRef } from 'react';
import { SectionReveal } from '../../../components/common/SectionReveal';

const problems = [
  'Scattered records.',
  'Manual verification.',
  'Unclear dues.',
  'Lost receipts.',
  'Delayed communication.',
];

/**
 * ProblemSection — Editorial sequential problem statements revealed on scroll.
 * Uses IntersectionObserver to highlight each statement as it enters view.
 */
export const ProblemSection = () => {
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [scrollIndex, setScrollIndex] = useState(-1);
  const [showResolution, setShowResolution] = useState(false);
  const sectionRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowResolution(true);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);

    const updateOnScroll = () => {
      const targetY = window.innerHeight * 0.48;
      let closestIdx = -1;
      let minDistance = Infinity;

      itemRefs.current.forEach((node, idx) => {
        if (!node) return;
        const rect = node.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const centerY = rect.top + rect.height / 2;
        const dist = Math.abs(centerY - targetY);
        if (dist < minDistance) {
          minDistance = dist;
          closestIdx = idx;
        }
      });

      setScrollIndex(closestIdx);
    };

    updateOnScroll();
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateOnScroll);
      window.removeEventListener('resize', updateOnScroll);
    };
  }, []);

  const activeIndex = hoveredIndex !== -1 ? hoveredIndex : scrollIndex;

  return (
    <section
      ref={sectionRef}
      className="problem-section landing-section"
      id="platform"
      aria-label="The problem EduPay solves"
    >
      <div className="landing-container">
        <div style={{ maxWidth: '900px' }}>
          {/* Eyebrow */}
          <SectionReveal variant="fade">
            <div className="section-eyebrow">The Challenge</div>
          </SectionReveal>

          {/* Section headline */}
          <SectionReveal variant="up" delay={100}>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
              fontWeight: '400',
              color: 'var(--text-muted)',
              letterSpacing: '-0.01em',
              lineHeight: 1.4,
              marginBottom: 'clamp(3rem, 6vw, 6rem)'
            }}>
              Education should not make payments complicated.
            </h2>
          </SectionReveal>

          {/* Problem statements */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(1rem, 2vw, 1.75rem)' }}>
            {problems.map((problem, i) => (
              <div
                key={problem}
                ref={(node) => { itemRefs.current[i] = node; }}
                tabIndex={0}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(-1)}
                onFocus={() => setHoveredIndex(i)}
                onBlur={() => setHoveredIndex(-1)}
                className={`problem-statement${activeIndex === i ? ' active' : ''}`}
                style={{ cursor: 'pointer', transition: 'color 0.25s ease, opacity 0.25s ease, transform 0.25s ease' }}
                aria-label={problem}
              >
                {problem}
              </div>
            ))}
          </div>

          {/* Resolution */}
          <div style={{
            marginTop: 'clamp(3rem, 6vw, 5rem)',
            opacity: showResolution ? 1 : 0,
            transform: showResolution ? 'translateX(0)' : 'translateX(-20px)',
            transition: 'opacity 0.7s ease, transform 0.7s ease',
          }}>
            <div style={{
              width: '48px', height: '1px',
              background: 'var(--gold-primary)',
              marginBottom: '1.5rem'
            }} />
            <p className="problem-resolution">
              EduPay brings everything together.
            </p>
            <p style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
              color: 'var(--text-muted)',
              marginTop: '1.25rem',
              maxWidth: '480px',
              lineHeight: 1.7
            }}>
              One unified institutional portal for student fees, payments,
              scholarships, receipts and real-time financial visibility.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
