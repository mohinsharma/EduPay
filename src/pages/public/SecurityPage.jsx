import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Database,
  FileSearch,
  Key,
  Verified,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { LandingFooter } from '../landing/sections/LandingFooter';
import { SectionReveal } from '../../components/common/SectionReveal';

export const SecurityPage = () => {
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
                Enterprise Security & DBMS Integrity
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
              Institutional trust built on <span style={{ color: '#D8B75C', fontStyle: 'italic' }}>ACID database guarantees</span>.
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
              In education fintech, integrity is everything. Learn how EduPay combines strict role-based access control, cryptographic hash validation, and relational database constraints to secure institutional funds.
            </p>
          </SectionReveal>
        </section>

        {/* 6 Security Layers Grid */}
        <section style={{ background: '#0B2341', borderTop: '1px solid rgba(200,166,70,0.15)', borderBottom: '1px solid rgba(200,166,70,0.15)', padding: '5rem 0' }}>
          <div className="landing-container">
            <div className="row g-4">
              
              {[
                {
                  icon: <Lock size={22} />,
                  title: 'Role-Based Authentication',
                  desc: 'Cryptographic session tokens segregate student portals from bursar administrator tools, completely eliminating horizontal privilege escalation.',
                  tag: 'Zero-Trust'
                },
                {
                  icon: <Database size={22} />,
                  title: 'Referential Integrity Constraints',
                  desc: 'All student fee records, transactions, and scholarship records are bound by strict foreign key and check constraints preventing orphaned data.',
                  tag: 'DBMS Level'
                },
                {
                  icon: <Cpu size={22} />,
                  title: 'ACID Transaction Atomicity',
                  desc: 'Payment processing updates are completely atomic. Either the payment ledger and receipt are fully committed together, or cleanly rolled back.',
                  tag: 'Atomicity'
                },
                {
                  icon: <FileSearch size={22} />,
                  title: 'Immutable Audit Trail',
                  desc: 'Every fee generation, waiver application, gateway payment, and penalty modification generates an append-only audit event with timestamps.',
                  tag: 'Non-Repudiation'
                },
                {
                  icon: <Verified size={22} />,
                  title: 'Gateway Payload Validation',
                  desc: 'Webhook responses and client callbacks are verified against gateway cryptographic signatures before updating any student ledger state.',
                  tag: 'Verification'
                },
                {
                  icon: <Key size={22} />,
                  title: 'Digital Receipt Watermarking',
                  desc: 'E-receipts contain verifiable SHA-256 transaction hashes, bursar seal endorsements, and unique institutional receipt serial numbers.',
                  tag: 'Proof of Payment'
                }
              ].map((item, idx) => (
                <div key={item.title} className="col-12 col-md-6 col-lg-4">
                  <SectionReveal variant="up" delay={idx * 70}>
                    <div style={{ background: 'rgba(7, 26, 47, 0.7)', border: '1px solid rgba(200, 166, 70, 0.2)', borderRadius: '14px', padding: '1.75rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }} className="hover-lift">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(200, 166, 70, 0.12)', border: '1px solid rgba(200, 166, 70, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D8B75C' }}>
                            {item.icon}
                          </div>
                          <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.1em', color: '#D8B75C', textTransform: 'uppercase', background: 'rgba(200,166,70,0.1)', padding: '3px 8px', borderRadius: '4px' }}>
                            {item.tag}
                          </span>
                        </div>

                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: '#FFFDF8', marginBottom: '0.75rem' }}>
                          {item.title}
                        </h3>

                        <p style={{ color: '#9CA9B8', fontSize: '0.86rem', lineHeight: 1.6, margin: 0 }}>
                          {item.desc}
                        </p>
                      </div>

                      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(200,166,70,0.1)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#34D399' }}>
                        <CheckCircle2 size={13} />
                        <span>Enforced by EduPay Core Engine</span>
                      </div>
                    </div>
                  </SectionReveal>
                </div>
              ))}

            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="landing-container py-5 my-5 text-center">
          <SectionReveal variant="up">
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#FFFDF8', marginBottom: '1rem' }}>
              Experience the secure platform today.
            </h2>
            <p style={{ color: '#CBD5E1', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
              Explore the student payment flow or access the bursar command center with 1-click authentication.
            </p>
            <Link to="/login" className="btn-hero-primary" style={{ padding: '0.85rem 2rem' }}>
              <span>Enter EduPay Portal</span>
              <ArrowRight size={16} />
            </Link>
          </SectionReveal>
        </section>

      </main>

      <LandingFooter />
    </div>
  );
};

export default SecurityPage;
