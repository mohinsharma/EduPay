import React, { useState, useEffect, useRef } from 'react';
import { SectionReveal } from '../../../components/common/SectionReveal';
import { TrendingUp, Users, AlertCircle, CheckCircle } from 'lucide-react';

const metrics = [
  {
    label: 'Total Fees Assigned',
    value: 740000,
    formatted: '₹7,40,000',
    sub: 'Gross institutional billing',
    progress: 1,
    color: 'var(--text-white)',
    icon: <TrendingUp size={18} />,
  },
  {
    label: 'Total Collected',
    value: 468000,
    formatted: '₹4,68,000',
    sub: '63.2% collection rate',
    progress: 0.632,
    color: '#34D399',
    icon: <CheckCircle size={18} />,
  },
  {
    label: 'Outstanding Balance',
    value: 272000,
    formatted: '₹2,72,000',
    sub: '5 students with pending dues',
    progress: 0.368,
    color: '#FBBF24',
    icon: <AlertCircle size={18} />,
  },
  {
    label: 'Enrolled Students',
    value: 8,
    formatted: '8',
    sub: 'Across CSE, ECE, ME departments',
    progress: 1,
    color: '#FAF9F6',
    icon: <Users size={18} />,
  },
];

const statusItems = [
  { label: 'Fully Settled', count: 3, pct: 37.5, color: '#34D399' },
  { label: 'Partial Payments', count: 4, pct: 50, color: '#FBBF24' },
  { label: 'Zero Payment', count: 1, pct: 12.5, color: '#F87171' },
];

/**
 * AnimatedCounter — counts up from 0 to target when triggered.
 */
const AnimatedCounter = ({ target, prefix = '', suffix = '', duration = 1800, triggered }) => {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    if (!triggered) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) { setDisplay(target); return; }

    startRef.current = null;
    const step = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const progress = Math.min((ts - startRef.current) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      setDisplay(Math.round(ease * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [triggered, target, duration]);

  const fmt = (n) => {
    if (target >= 100000) return `₹${(n / 100000).toFixed(n < 10000 ? 0 : 2)}L`;
    if (target >= 1000) return `₹${n.toLocaleString('en-IN')}`;
    return n.toString();
  };

  return <span>{target >= 1000 ? fmt(display) : `${prefix}${display}${suffix}`}</span>;
};

/**
 * FinancialClaritySection — Animated financial metrics with progress bars.
 * Counters only trigger once on viewport entry.
 */
export const FinancialClaritySection = () => {
  const [triggered, setTriggered] = useState(false);
  const [barsActive, setBarsActive] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggered(true);
          setTimeout(() => setBarsActive(true), 300);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="financial-section landing-section" id="financial" aria-label="Financial overview">
      <div className="landing-container">

        {/* Header */}
        <SectionReveal variant="up">
          <div className="section-eyebrow">Financial Clarity</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'flex-end', gap: '2rem' }}>
            <h2 className="landing-h2" style={{ maxWidth: '560px' }}>
              Real numbers.<br />
              <span style={{ color: 'var(--gold-light)', fontStyle: 'italic' }}>Real clarity.</span>
            </h2>
            <div style={{ textAlign: 'right', paddingBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-dim)' }}>
                Academic Year 2024–25
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--gold-primary)', marginTop: '2px' }}>University Finance</div>
            </div>
          </div>
        </SectionReveal>

        {/* Metric grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.5rem',
          marginTop: '3.5rem'
        }}>
          {metrics.map((metric, i) => (
            <SectionReveal key={metric.label} variant="up" delay={i * 100}>
              <div className="financial-metric">
                {/* Icon + label */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-dim)' }}>
                    {metric.label}
                  </span>
                  <span style={{ color: metric.color, opacity: 0.7 }}>{metric.icon}</span>
                </div>

                {/* Value */}
                <div className="financial-metric-value" style={{ color: metric.color }}>
                  <AnimatedCounter
                    target={metric.value}
                    triggered={triggered}
                    duration={1600 + i * 200}
                  />
                </div>

                {/* Sub-label */}
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                  {metric.sub}
                </div>

                {/* Progress bar */}
                <div className="financial-progress-track">
                  <div
                    className={`financial-progress-fill${barsActive ? ' animate' : ''}`}
                    style={{
                      background: `linear-gradient(90deg, ${metric.color}66, ${metric.color})`,
                      transitionDelay: `${i * 150}ms`,
                      transform: barsActive ? `scaleX(${metric.progress})` : 'scaleX(0)'
                    }}
                  />
                </div>
              </div>
            </SectionReveal>
          ))}
        </div>

        {/* Payment status breakdown */}
        <SectionReveal variant="up" delay={400}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            marginTop: '3rem',
            padding: '2.5rem',
            border: '1px solid rgba(200,166,70,0.12)',
            borderRadius: 'var(--radius-xl)',
            background: 'rgba(21,21,21,0.5)'
          }}>
            <div>
              <div className="section-eyebrow" style={{ marginBottom: '0.75rem' }}>Payment Status</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', lineHeight: 1.6 }}>
                Breakdown of student payment status across all enrolled students for the current academic year.
              </p>
            </div>
            {statusItems.map((item, i) => (
              <div key={item.label} style={{ paddingLeft: '1.5rem', borderLeft: '1px solid rgba(200,166,70,0.1)' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: item.color, marginBottom: '0.5rem' }}>
                  {item.label}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-white)', letterSpacing: '-0.02em', lineHeight: 1 }}>
                  {triggered ? <AnimatedCounter target={item.count} triggered={triggered} duration={900 + i * 150} /> : '0'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
                  {item.pct}% of students
                </div>
                <div style={{
                  marginTop: '0.75rem',
                  height: '2px',
                  background: 'rgba(200,166,70,0.1)',
                  borderRadius: '2px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: `${item.pct}%`,
                    background: item.color,
                    borderRadius: '2px',
                    transform: barsActive ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'left',
                    transition: 'transform 1.2s cubic-bezier(0.22,1,0.36,1)',
                    transitionDelay: `${i * 200 + 400}ms`
                  }} />
                </div>
              </div>
            ))}
          </div>
        </SectionReveal>

      </div>
    </section>
  );
};

export default FinancialClaritySection;
