import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Users,
  ShieldCheck,
  CreditCard,
  FileCheck,
  Award,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Database,
  Calculator
} from 'lucide-react';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { LandingFooter } from '../landing/sections/LandingFooter';
import { SectionReveal } from '../../components/common/SectionReveal';

export const PlatformPage = () => {
  return (
    <div style={{ background: '#071A2F', color: '#FFFDF8', minHeight: '100vh' }}>
      <LandingNavbar />

      <main style={{ paddingTop: '100px' }}>
        {/* Header Hero */}
        <section className="landing-container py-5">
          <SectionReveal variant="up">
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3" style={{ background: 'rgba(200, 166, 70, 0.12)', border: '1px solid rgba(200, 166, 70, 0.3)' }}>
              <Sparkles size={14} color="#D8B75C" />
              <span style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.1em', color: '#D8B75C', textTransform: 'uppercase' }}>
                EduPay Platform Architecture
              </span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.5rem, 5vw, 4.2rem)',
                fontWeight: '400',
                lineHeight: 1.15,
                color: '#FFFDF8',
                letterSpacing: '-0.02em',
                maxWidth: '900px',
                marginBottom: '1.5rem'
              }}
            >
              Enterprise fintech designed specifically for <span style={{ color: '#D8B75C', fontStyle: 'italic' }}>higher education</span>.
            </h1>

            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(1.05rem, 1.6vw, 1.25rem)',
                color: '#CBD5E1',
                maxWidth: '750px',
                lineHeight: 1.7,
                marginBottom: '3rem'
              }}
            >
              EduPay replaces antiquated college ERP modules with a modern, high-performance financial infrastructure. Explore the dual-portal system, calculation engine, and settlement channels.
            </p>
          </SectionReveal>
        </section>

        {/* Dual Portal Showcase: Student & Admin */}
        <section style={{ background: '#0B2341', borderTop: '1px solid rgba(200,166,70,0.15)', borderBottom: '1px solid rgba(200,166,70,0.15)', padding: '5rem 0' }}>
          <div className="landing-container">
            <div className="row g-5 align-items-stretch">
              
              {/* Student Portal Card */}
              <div className="col-12 col-lg-6">
                <SectionReveal variant="left">
                  <div style={{ background: 'rgba(7, 26, 47, 0.8)', border: '1px solid rgba(200, 166, 70, 0.25)', borderRadius: '16px', padding: '2.5rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(56, 189, 248, 0.15)', border: '1px solid rgba(56, 189, 248, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38BDF8', marginBottom: '1.5rem' }}>
                        <Users size={24} />
                      </div>
                      <span style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.12em', color: '#38BDF8', textTransform: 'uppercase' }}>
                        Student Experience
                      </span>
                      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: '#FFFDF8', marginTop: '0.4rem', marginBottom: '1rem' }}>
                        Student Financial Portal
                      </h2>
                      <p style={{ color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                        Designed to relieve financial friction and administrative ambiguity. Students have 24/7 autonomous access to fee ledgers, instantaneous checkouts, and verifiable receipts.
                      </p>

                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                        {[
                          'Dynamic fee breakdown by semester and course',
                          'Instant multi-gateway checkout (UPI, Card, Net Banking)',
                          'Digital downloadable PDF receipts with official endorsements',
                          'Automated scholarship discount tracking',
                          'Milestone timeline & proactive due-date reminders'
                        ].map((item, idx) => (
                          <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: '#E2E8F0' }}>
                            <CheckCircle2 size={16} color="#34D399" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link to="/login" className="btn-hero-primary" style={{ width: 'fit-content' }}>
                      <span>Access Student Portal</span>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </SectionReveal>
              </div>

              {/* Admin Portal Card */}
              <div className="col-12 col-lg-6">
                <SectionReveal variant="right">
                  <div style={{ background: 'rgba(7, 26, 47, 0.8)', border: '1px solid rgba(200, 166, 70, 0.25)', borderRadius: '16px', padding: '2.5rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(200, 166, 70, 0.15)', border: '1px solid rgba(200, 166, 70, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D8B75C', marginBottom: '1.5rem' }}>
                        <ShieldCheck size={24} />
                      </div>
                      <span style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.12em', color: '#D8B75C', textTransform: 'uppercase' }}>
                        Administrative Command
                      </span>
                      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: '#FFFDF8', marginTop: '0.4rem', marginBottom: '1rem' }}>
                        Bursar & Admin Command Center
                      </h2>
                      <p style={{ color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                        Complete institutional governance with instant audit verification, cohort filtering, department fee policies, and real-time revenue intelligence.
                      </p>

                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                        {[
                          'Full Student CRUD and enrollment management',
                          'Department-wise fee architecture & installment configuration',
                          'Manual & automated payment verification ledger',
                          'Scholarship approval workflow & penalty management',
                          'Exportable institutional collection analytics & audit logs'
                        ].map((item, idx) => (
                          <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: '#E2E8F0' }}>
                            <CheckCircle2 size={16} color="#D8B75C" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link to="/login" className="btn-hero-secondary" style={{ width: 'fit-content', textDecoration: 'none' }}>
                      <span>Access Admin Command</span>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </SectionReveal>
              </div>

            </div>
          </div>
        </section>

        {/* Calculation Engine & DBMS Math Invariant */}
        <section className="landing-container py-5 my-5">
          <SectionReveal variant="up">
            <div className="section-eyebrow">Financial Logic Engine</div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: '#FFFDF8', marginBottom: '1.5rem' }}>
              Mathematical precision without ledger drift.
            </h2>
            <p style={{ color: '#CBD5E1', fontSize: '1.05rem', maxWidth: '700px', lineHeight: 1.7, marginBottom: '3rem' }}>
              Every calculation in EduPay is strictly governed by relational database constraints. No manual ledger tampering, no phantom balances.
            </p>

            <div className="row g-4">
              <div className="col-12 col-md-6">
                <div style={{ background: '#0B2341', border: '1px solid rgba(200,166,70,0.2)', borderRadius: '12px', padding: '2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#D8B75C', marginBottom: '1rem' }}>
                    <Calculator size={20} />
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      Payable Amount Formula
                    </span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: '#FFFDF8', background: 'rgba(7,26,47,0.8)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #C8A646' }}>
                    payable_amount = total_amount - scholarship_amount + penalty_amount
                  </div>
                  <p style={{ color: '#9CA9B8', fontSize: '0.85rem', marginTop: '1rem', lineHeight: 1.5, margin: 0 }}>
                    Automatically evaluated on invoice generation. Enforces non-negative balances and records scholarship deductions permanently.
                  </p>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div style={{ background: '#0B2341', border: '1px solid rgba(200,166,70,0.2)', borderRadius: '12px', padding: '2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34D399', marginBottom: '1rem' }}>
                    <Database size={20} />
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      Pending Balance Formula
                    </span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: '#34D399', background: 'rgba(7,26,47,0.8)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #34D399' }}>
                    pending_amount = payable_amount - paid_amount
                  </div>
                  <p style={{ color: '#9CA9B8', fontSize: '0.85rem', marginTop: '1rem', lineHeight: 1.5, margin: 0 }}>
                    State transition to <code>PAID</code> occurs immediately upon full settlement, <code>PARTIAL</code> on installment payments, and <code>PENDING</code> otherwise.
                  </p>
                </div>
              </div>
            </div>
          </SectionReveal>
        </section>

      </main>

      <LandingFooter />
    </div>
  );
};

export default PlatformPage;
