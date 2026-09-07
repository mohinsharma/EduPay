import React from 'react';
import { SectionReveal } from '../../../components/common/SectionReveal';
import { Sparkles, CheckCircle, Zap, Shield, HeartHandshake, Eye } from 'lucide-react';

const pillars = [
  {
    num: '01',
    title: 'ONE PLATFORM',
    desc: 'Unifies fees, waivers, payments, student records, and receipts into a cohesive institutional ecosystem.',
    icon: <Sparkles size={20} />
  },
  {
    num: '02',
    title: 'ONE SOURCE OF TRUTH',
    desc: 'Relational DBMS schema prevents duplicate entries, ledger drift, and fragmented departmental spreadsheets.',
    icon: <Shield size={20} />
  },
  {
    num: '03',
    title: 'CLEAR FINANCES',
    desc: 'Transparent line-item fee breakdowns so students and bursars always know exact payable amounts and due dates.',
    icon: <Eye size={20} />
  },
  {
    num: '04',
    title: 'FASTER PAYMENTS',
    desc: 'Frictionless 1-click checkout supporting UPI QR, Cards, and Net Banking with instantaneous digital receipt issuance.',
    icon: <Zap size={20} />
  },
  {
    num: '05',
    title: 'BETTER ADMINISTRATION',
    desc: 'Live real-time dashboards, automated penalty calculation, scholarship tracking, and exportable audit reports.',
    icon: <CheckCircle size={20} />
  },
  {
    num: '06',
    title: 'BETTER STUDENT EXPERIENCE',
    desc: 'A calm, editorial, anxiety-free financial interface built for student autonomy and respect.',
    icon: <HeartHandshake size={20} />
  }
];

export const WhyEduPaySection = () => {
  return (
    <section className="landing-section" id="why-edupay" style={{ background: '#0B2341', borderTop: '1px solid rgba(200,166,70,0.15)', borderBottom: '1px solid rgba(200,166,70,0.15)' }}>
      <div className="landing-container py-5">
        
        {/* Header */}
        <SectionReveal variant="up">
          <div className="section-eyebrow">The EduPay Standard</div>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)',
              fontWeight: '400',
              lineHeight: 1.15,
              color: '#FFFDF8',
              letterSpacing: '-0.02em',
              maxWidth: '850px',
              marginBottom: '1.5rem'
            }}
          >
            Why modern universities choose <span style={{ color: '#D8B75C', fontStyle: 'italic' }}>EduPay</span>.
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(1rem, 1.5vw, 1.15rem)',
              color: '#CBD5E1',
              maxWidth: '700px',
              lineHeight: 1.7,
              marginBottom: '3.5rem'
            }}
          >
            Built for institutional scale and student simplicity. Six foundational pillars define every interaction in the EduPay architecture.
          </p>
        </SectionReveal>

        {/* 6 Pillars Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {pillars.map((pillar, idx) => (
            <SectionReveal key={pillar.title} variant="up" delay={idx * 80}>
              <div
                style={{
                  background: 'rgba(7, 26, 47, 0.65)',
                  border: '1px solid rgba(200, 166, 70, 0.2)',
                  borderRadius: '14px',
                  padding: '1.75rem',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.3s ease',
                  position: 'relative'
                }}
                className="hover-lift"
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: '800', color: '#D8B75C', letterSpacing: '0.1em' }}>
                      {pillar.num}
                    </span>
                    <div style={{ color: '#D8B75C', opacity: 0.8 }}>
                      {pillar.icon}
                    </div>
                  </div>

                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.15rem',
                      fontWeight: '800',
                      letterSpacing: '0.04em',
                      color: '#FFFDF8',
                      marginBottom: '0.75rem'
                    }}
                  >
                    {pillar.title}
                  </h3>

                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.88rem',
                      color: '#9CA9B8',
                      lineHeight: 1.6,
                      margin: 0
                    }}
                  >
                    {pillar.desc}
                  </p>
                </div>

                <div style={{ width: '100%', height: '1px', background: 'rgba(200,166,70,0.15)', marginTop: '1.5rem' }} />
              </div>
            </SectionReveal>
          ))}
        </div>

      </div>
    </section>
  );
};

export default WhyEduPaySection;
