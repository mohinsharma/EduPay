import React from 'react';
import { SectionReveal } from '../../../components/common/SectionReveal';
import { Lock, Database, ShieldCheck, Users, FileSearch, Verified } from 'lucide-react';

const trustPillars = [
  {
    icon: <Lock size={20} />,
    title: 'Secure Authentication',
    desc: 'Role-based access control separating student and administrator privileges with session management.',
  },
  {
    icon: <Database size={20} />,
    title: 'Database Integrity',
    desc: 'Referential integrity constraints enforced at the DBMS level. Foreign keys, NOT NULL, UNIQUE constraints.',
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Transaction Validation',
    desc: 'Every payment atomically validated before ledger update. Duplicate prevention built-in.',
  },
  {
    icon: <Users size={20} />,
    title: 'Role-Based Access',
    desc: 'Students see only their data. Admins control institutional data. No cross-role data leakage.',
  },
  {
    icon: <FileSearch size={20} />,
    title: 'Audit Records',
    desc: 'Every transaction carries a unique ID, timestamp, gateway reference, and immutable record.',
  },
  {
    icon: <Verified size={20} />,
    title: 'Payment Verification',
    desc: 'Gateway responses verified before any fee status update. ACID-compliant state transitions.',
  },
];

/**
 * SecuritySection — Trust and integrity section with abstract architectural visual.
 * No cliché padlock graphic — uses a refined data/architecture aesthetic.
 */
export const SecuritySection = () => {
  return (
    <section className="security-section landing-section" id="security" aria-label="Security and trust">
      <div className="landing-container">

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '5rem', alignItems: 'center' }}>

          {/* Left — text and abstract visual */}
          <div>
            <SectionReveal variant="left">
              <div className="section-eyebrow">Trust & Security</div>
              <h2 className="landing-h2">
                Built for<br />
                <span style={{ color: 'var(--gold-light)', fontStyle: 'italic' }}>financial trust.</span>
              </h2>
              <p className="landing-body" style={{ marginTop: '1.5rem', maxWidth: '400px' }}>
                EduPay enforces institutional-grade data integrity at every layer —
                from DBMS constraints to role-based access to transaction atomicity.
              </p>
            </SectionReveal>

            {/* Abstract architecture visual */}
            <SectionReveal variant="up" delay={300}>
              <div style={{
                marginTop: '3rem',
                padding: '2rem',
                border: '1px solid rgba(200,166,70,0.15)',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(21, 21, 21, 0.7)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                lineHeight: 2,
                color: 'var(--text-dim)'
              }} aria-hidden="true">
                <div style={{ color: 'var(--gold-primary)', marginBottom: '0.5rem' }}>— SYSTEM LAYERS —</div>
                <div><span style={{ color: 'var(--gold-light)' }}>01</span> &nbsp;Presentation Layer &nbsp;&nbsp;<span style={{ color: '#34D399' }}>✓</span></div>
                <div><span style={{ color: 'var(--gold-light)' }}>02</span> &nbsp;Auth &amp; Session Guard &nbsp;<span style={{ color: '#34D399' }}>✓</span></div>
                <div><span style={{ color: 'var(--gold-light)' }}>03</span> &nbsp;Business Logic &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: '#34D399' }}>✓</span></div>
                <div><span style={{ color: 'var(--gold-light)' }}>04</span> &nbsp;Payment Gateway &nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: '#34D399' }}>✓</span></div>
                <div><span style={{ color: 'var(--gold-light)' }}>05</span> &nbsp;DBMS / Ledger &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: '#C8A646' }}>ATOMIC</span></div>
                <div style={{ marginTop: '0.5rem', color: '#34D399', fontSize: '0.65rem', letterSpacing: '0.15em' }}>
                  ALL SYSTEMS OPERATIONAL
                </div>
              </div>
            </SectionReveal>
          </div>

          {/* Right — trust pillars grid */}
          <SectionReveal variant="right" delay={200} stagger style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {trustPillars.map((pillar, i) => (
              <div
                key={pillar.title}
                className="trust-pillar"
                style={{
                  opacity: 0,
                  animation: 'fadeInUp 0.5s ease both',
                  animationDelay: `${i * 80}ms`
                }}
              >
                <div className="trust-pillar-icon" style={{ color: 'var(--gold-primary)' }}>
                  {pillar.icon}
                </div>
                <h3 style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  color: 'var(--text-light)',
                  marginBottom: '0.5rem',
                  letterSpacing: '-0.01em'
                }}>
                  {pillar.title}
                </h3>
                <p style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.8rem',
                  color: 'var(--text-dim)',
                  lineHeight: 1.6
                }}>
                  {pillar.desc}
                </p>
              </div>
            ))}
          </SectionReveal>
        </div>

        {/* Mobile layout collapse */}
        <style>{`
          @media (max-width: 900px) {
            .security-section .landing-container > div {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>

      </div>
    </section>
  );
};

export default SecuritySection;
