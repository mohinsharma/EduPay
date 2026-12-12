import React from 'react';
import { Link } from 'react-router-dom';
import { SectionReveal } from '../../../components/common/SectionReveal';
import { CreditCard, FileText, Clock, Award, Calendar, BarChart2, ArrowRight } from 'lucide-react';

const studentFeatures = [
  {
    icon: <CreditCard size={22} color="#FFFDF8" />,
    title: 'Pay Now',
    desc: 'UPI, Debit/Credit Card, Net Banking. Instant settlement with zero surcharge.',
    tag: 'Multi-gateway',
    color: '#C8A646',
  },
  {
    icon: <FileText size={22} color="#FFFDF8" />,
    title: 'Fee Overview',
    desc: 'Complete semester-wise fee breakdown with scholarship adjustments and pending balance.',
    tag: 'Transparent',
    color: '#C8A646',
  },
  {
    icon: <Clock size={22} color="#FFFDF8" />,
    title: 'Payment History',
    desc: 'Every transaction logged with timestamps, amounts, and gateway reference numbers.',
    tag: 'Full Audit',
    color: '#34D399',
  },
  {
    icon: <FileText size={22} color="#FFFDF8" />,
    title: 'Receipts',
    desc: 'Instant digital receipts downloadable as PDF, backed by the DBMS ledger.',
    tag: 'Instant',
    color: '#FBBF24',
  },
  {
    icon: <Calendar size={22} color="#FFFDF8" />,
    title: 'Due Dates',
    desc: 'Clear fee payment milestones and deadlines with smart reminders.',
    tag: 'Proactive',
    color: '#A78BFA',
  },
  {
    icon: <Award size={22} color="#FFFDF8" />,
    title: 'Scholarships',
    desc: 'Merit and need-based scholarship tracking with automatic fee reduction calculation.',
    tag: 'Automated',
    color: '#FB923C',
  },
];

/**
 * StudentExperienceSection — Horizontal scrollable feature cards on light paper background.
 */
export const StudentExperienceSection = () => {
  return (
    <section className="student-exp-section landing-section" id="students" aria-label="Student experience">
      <div className="landing-container">

        {/* Header */}
        <SectionReveal variant="up">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
            <div>
              <div className="section-eyebrow" style={{ color: 'var(--gold-antique)' }}>Student Portal</div>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-section)',
                fontWeight: '600',
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
                color: 'var(--text-dark)',
                maxWidth: '520px'
              }}>
                Everything a student needs.<br />
                <span style={{ fontStyle: 'italic', color: 'var(--gold-antique)' }}>Nothing they don't.</span>
              </h2>
            </div>
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.85rem',
                fontWeight: '700',
                color: 'var(--text-dark)',
                textDecoration: 'none',
                borderBottom: '1px solid var(--gold-antique)',
                paddingBottom: '2px',
                transition: 'color 0.2s, gap 0.2s'
              }}
              id="student-portal-link"
            >
              Enter Student Portal <ArrowRight size={14} />
            </Link>
          </div>

          <p style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
            color: 'var(--text-dark-secondary)',
            lineHeight: 1.7,
            maxWidth: '540px',
            marginTop: '1.5rem'
          }}>
            A personal financial hub designed around students — not bureaucracy.
            Clear, fast, and always accessible.
          </p>
        </SectionReveal>

        {/* Scrollable cards */}
        <div className="exp-card-scroll" style={{ marginTop: '3rem' }} role="list">
          {studentFeatures.map((feature, i) => (
            <div
              key={feature.title}
              className="exp-card"
              role="listitem"
              style={{
                opacity: 0,
                animation: 'fadeInUp 0.5s ease both',
                animationDelay: `${i * 80}ms`
              }}
            >
              {/* Icon */}
              <div className="exp-card-icon" style={{ background: feature.color + '22', border: `1px solid ${feature.color}44` }}>
                <div style={{ color: feature.color }}>{React.cloneElement(feature.icon, { color: feature.color })}</div>
              </div>

              {/* Tag */}
              <div style={{
                display: 'inline-block',
                fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase',
                padding: '0.2rem 0.6rem',
                background: feature.color + '18',
                color: feature.color,
                borderRadius: '4px',
                marginBottom: '0.75rem'
              }}>
                {feature.tag}
              </div>

              {/* Title */}
              <h3 style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '1.05rem',
                fontWeight: '700',
                color: 'var(--text-dark)',
                marginBottom: '0.5rem',
                letterSpacing: '-0.01em'
              }}>
                {feature.title}
              </h3>

              {/* Desc */}
              <p style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.875rem',
                color: '#667085',
                lineHeight: 1.6
              }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Scroll hint for mobile */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          marginTop: '1rem',
          fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase',
          color: '#999'
        }}>
          <span>← Swipe →</span>
        </div>

      </div>
    </section>
  );
};

export default StudentExperienceSection;
