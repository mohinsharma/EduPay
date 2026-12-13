import React from 'react';
import { Link } from 'react-router-dom';
import { SectionReveal } from '../../../components/common/SectionReveal';
import { Users, DollarSign, CheckSquare, Award, AlertTriangle, BarChart3, ArrowRight } from 'lucide-react';

const adminFeatures = [
  { icon: <Users size={16} />, label: 'Student Management', desc: 'Full CRUD: enroll, edit, view, deactivate' },
  { icon: <DollarSign size={16} />, label: 'Fee Structures', desc: 'Department-wise fee architecture' },
  { icon: <CheckSquare size={16} />, label: 'Payment Verification', desc: 'Audit and verify all transactions' },
  { icon: <Award size={16} />, label: 'Scholarships', desc: 'Approve grants, apply discounts' },
  { icon: <AlertTriangle size={16} />, label: 'Penalties', desc: 'Apply and waive late payment fines' },
  { icon: <BarChart3 size={16} />, label: 'Reports & Analytics', desc: 'Live departmental collection data' },
];

// Simulated admin table preview data
const tableRows = [
  { id: 'CS2024001', name: 'Aarav Sharma', dept: 'CSE', status: 'PAID',    paid: '₹85,000', pending: '₹0' },
  { id: 'EC2024015', name: 'Rohan Verma',  dept: 'ECE', status: 'PARTIAL', paid: '₹45,000', pending: '₹46,500' },
  { id: 'ME2024009', name: 'Kabir Mehta',  dept: 'ME',  status: 'PENDING', paid: '₹0',      pending: '₹85,000' },
  { id: 'CS2024003', name: 'Sneha Reddy',  dept: 'CSE', status: 'PAID',    paid: '₹95,000', pending: '₹0' },
];

const statusColors = {
  PAID: '#34D399',
  PARTIAL: '#FBBF24',
  PENDING: '#F87171',
};

/**
 * AdminExperienceSection — Dark section showcasing admin features and dashboard preview.
 */
export const AdminExperienceSection = () => {
  return (
    <section className="admin-exp-section landing-section" id="admin" aria-label="Admin experience">
      {/* Background grid */}
      <div aria-hidden="true" style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(200,166,70,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(200,166,70,0.03) 1px, transparent 1px)',
        backgroundSize: '80px 80px'
      }} />

      <div className="landing-container" style={{ position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <SectionReveal variant="up">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
            <div>
              <div className="section-eyebrow">Admin Portal</div>
              <h2 className="landing-h2" style={{ maxWidth: '520px' }}>
                One command center.<br />
                <span style={{ color: 'var(--gold-light)', fontStyle: 'italic' }}>Complete visibility.</span>
              </h2>
            </div>
            <Link to="/login" style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              fontFamily: 'var(--font-sans)', fontSize: '0.85rem', fontWeight: '700',
              color: 'var(--gold-light)', textDecoration: 'none',
              borderBottom: '1px solid rgba(200,166,70,0.4)', paddingBottom: '2px'
            }} id="admin-portal-link">
              Enter Admin Portal <ArrowRight size={14} />
            </Link>
          </div>
        </SectionReveal>

        <div className="row g-4 g-lg-5 align-items-start mt-4">

          {/* Left — feature pills */}
          <div className="col-12 col-lg-5">
            <SectionReveal variant="left" delay={100}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {adminFeatures.map((feat, i) => (
                  <div
                    key={feat.label}
                    className="admin-feature-pill"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <span style={{ color: 'var(--gold-primary)', flexShrink: 0 }}>{feat.icon}</span>
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: '600', color: 'var(--text-light)', marginBottom: '2px' }}>
                        {feat.label}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)' }}>{feat.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionReveal>
          </div>

          {/* Right — dashboard preview table */}
          <div className="col-12 col-lg-7">
            <SectionReveal variant="right" delay={200}>
              <div style={{
                border: '1px solid rgba(200,166,70,0.2)',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                background: 'rgba(21,21,21,0.7)',
                backdropFilter: 'blur(10px)'
              }}>
                {/* Table header */}
                <div style={{
                  padding: '1rem 1.25rem',
                  borderBottom: '1px solid rgba(200,166,70,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.08em', color: 'var(--gold-light)' }}>
                    STUDENT LEDGER
                  </span>
                  <span style={{
                    fontSize: '0.65rem', padding: '0.2rem 0.6rem',
                    background: 'rgba(52,211,153,0.12)', color: '#34D399',
                    border: '1px solid rgba(52,211,153,0.25)', borderRadius: '4px'
                  }}>
                    LIVE
                  </span>
                </div>

                {/* Scrollable inner wrapper for mobile */}
                <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                  <div style={{ minWidth: '500px' }}>
                    {/* Column headers */}
                    <div style={{
                      display: 'grid', gridTemplateColumns: '1.05fr 1.2fr 0.65fr 0.85fr 0.85fr', gap: '0.75rem',
                      padding: '0.65rem 1.25rem',
                      borderBottom: '1px solid rgba(200,166,70,0.1)',
                      background: 'rgba(32,32,32,0.6)'
                    }}>
                      {['ROLL NO', 'STUDENT', 'DEPT', 'PAID', 'STATUS'].map(h => (
                        <span key={h} style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', color: 'var(--gold-primary)', textTransform: 'uppercase' }}>{h}</span>
                      ))}
                    </div>

                    {/* Rows */}
                    {tableRows.map((row, i) => (
                      <div
                        key={row.id}
                        style={{
                          display: 'grid', gridTemplateColumns: '1.05fr 1.2fr 0.65fr 0.85fr 0.85fr', gap: '0.75rem', alignItems: 'center',
                          padding: '0.9rem 1.25rem',
                          borderBottom: i < tableRows.length - 1 ? '1px solid rgba(200,166,70,0.06)' : 'none',
                          transition: 'background 0.2s',
                          opacity: 0,
                          animation: 'fadeInUp 0.4s ease both',
                          animationDelay: `${0.2 + i * 0.1}s`
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(200,166,70,0.04)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--gold-light)' }}>{row.id}</span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-light)', fontWeight: '500', whiteSpace: 'nowrap' }}>{row.name}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{row.dept}</span>
                        <span style={{ fontSize: '0.85rem', color: '#34D399', fontWeight: '600', whiteSpace: 'nowrap' }}>{row.paid}</span>
                        <span style={{
                          fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.06em',
                          padding: '0.2rem 0.55rem',
                          background: statusColors[row.status] + '18',
                          color: statusColors[row.status],
                          borderRadius: '4px',
                          border: `1px solid ${statusColors[row.status]}30`,
                          display: 'inline-block',
                          textAlign: 'center',
                          whiteSpace: 'nowrap'
                        }}>
                          {row.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </SectionReveal>
          </div>
        </div>

      </div>
    </section>
  );
};

export default AdminExperienceSection;
