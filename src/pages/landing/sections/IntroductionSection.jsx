import React from 'react';
import { SectionReveal } from '../../../components/common/SectionReveal';
import {
  Users,
  ShieldCheck,
  CreditCard,
  Layers,
  Award,
  FileCheck,
  BarChart3
} from 'lucide-react';

const connections = [
  { icon: <Users size={18} />, label: 'Students', desc: 'Real-time balances & 1-click fee checkout' },
  { icon: <ShieldCheck size={18} />, label: 'Administrators', desc: 'Centralized command & live audit verification' },
  { icon: <CreditCard size={18} />, label: 'Payments', desc: 'Atomic multi-gateway settlement' },
  { icon: <Layers size={18} />, label: 'Fees', desc: 'Departmental structured fee policies' },
  { icon: <Award size={18} />, label: 'Scholarships', desc: 'Automated discount & waiver calculations' },
  { icon: <FileCheck size={18} />, label: 'Receipts', desc: 'Tamper-proof digital & PDF vouchers' },
  { icon: <BarChart3 size={18} />, label: 'Reports', desc: 'Institutional analytics & cohort tracking' }
];

/**
 * Section 02 — Introduction
 * Large editorial statement with generous whitespace, elegant typography,
 * and structured interconnected cards.
 */
export const IntroductionSection = () => {
  return (
    <section className="landing-section" id="introduction" style={{ background: '#151515', borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      <div className="landing-container py-5">
        
        {/* Eyebrow and Headline */}
        <SectionReveal variant="up">
          <div className="section-eyebrow">Institutional Mission</div>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)',
              fontWeight: '400',
              lineHeight: 1.15,
              color: '#FFFDF8',
              letterSpacing: '-0.02em',
              maxWidth: '900px',
              marginBottom: '1.75rem'
            }}
          >
            Financial <span className="red-editorial-reveal active">clarity</span> should be part of the <span style={{ color: '#D8B75C', fontStyle: 'italic' }}>student experience</span>.
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(1.05rem, 1.6vw, 1.25rem)',
              color: '#CBD5E1',
              maxWidth: '760px',
              lineHeight: 1.7,
              marginBottom: '3.5rem'
            }}
          >
            EduPay bridges the historic divide between educational governance and modern financial infrastructure. Designed from the ground up on relational DBMS integrity, it unites every constituent into a single transparent ecosystem.
          </p>
        </SectionReveal>

        {/* The Connection Matrix */}
        <SectionReveal variant="up" delay={200}>
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: '700',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#C8A646',
              marginBottom: '1.5rem'
            }}
          >
            EduPay connects every dimension:
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.25rem'
            }}
          >
            {connections.map((item, i) => (
              <div
                key={item.label}
                style={{
                  background: '#1A1A1A',
                  border: '1px solid #2B2B2B',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                className="hover-lift"
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    background: 'rgba(200, 166, 70, 0.12)',
                    border: '1px solid rgba(200, 166, 70, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#D8B75C'
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '1.05rem',
                      fontWeight: '700',
                      color: '#FFFDF8',
                      marginBottom: '0.25rem'
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.82rem',
                      color: '#9CA9B8',
                      lineHeight: 1.5
                    }}
                  >
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionReveal>

      </div>
    </section>
  );
};

export default IntroductionSection;
