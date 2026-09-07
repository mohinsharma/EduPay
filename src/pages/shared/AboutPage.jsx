import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Database,
  Layers,
  Award,
  GraduationCap,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { LandingFooter } from '../landing/sections/LandingFooter';
import { PageHeader } from '../../components/common/PageHeader';
import { SectionReveal } from '../../components/common/SectionReveal';

export const AboutPage = () => {
  const { isAuthenticated } = useAuth();

  const content = (
    <div className="container-xl py-4 py-lg-5" style={{ minHeight: '80vh' }}>
      <PageHeader
        title="About EDUPAY Platform Architecture"
        subtitle="Next-generation university DBMS and frontend financial governance prototype"
        breadcrumbs={[
          { label: 'Platform Info' },
          { label: 'About Architecture' }
        ]}
      />

      {/* Hero Editorial Card */}
      <div className="card-navy p-4 p-md-5 mb-5 anim-fade-in">
        <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3" style={{ background: 'rgba(200, 166, 70, 0.15)', border: '1px solid rgba(200, 166, 70, 0.3)' }}>
          <Sparkles size={14} color="#D8B75C" />
          <span style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.08em', color: '#D8B75C', textTransform: 'uppercase' }}>
            Academic Engineering Project
          </span>
        </div>

        <h2 className="editorial-heading mb-3" style={{ fontSize: '2.4rem' }}>
          Smarter Payments. Simpler Education.
        </h2>

        <p style={{ color: '#CBD5E1', fontSize: '1.05rem', lineHeight: 1.6, maxWidth: '800px' }}>
          <strong>EDUPAY</strong> is a centralized university fee-management prototype designed to connect Students, Administrators, Payment Gateways, and Relational Database Systems. Developed as a competition-grade DBMS + React.js project, it transforms conventional college ERPs into an editorial, transparent, and instantaneous financial platform.
        </p>

        <div className="d-flex flex-wrap gap-3 mt-4">
          <Link to="/platform" className="btn-hero-primary" style={{ padding: '0.65rem 1.5rem', fontSize: '0.88rem' }}>
            <span>Explore Platform</span>
            <ArrowRight size={15} />
          </Link>
          <Link to="/security" className="btn-hero-secondary" style={{ padding: '0.65rem 1.5rem', fontSize: '0.88rem', textDecoration: 'none' }}>
            <span>Security & DBMS</span>
          </Link>
        </div>
      </div>

      {/* 4 Pillars Grid */}
      <div className="row g-4 mb-5">
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card-navy p-4 h-100 hover-lift">
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(200, 166, 70, 0.15)', border: '1px solid #C8A646', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D8B75C', marginBottom: '16px' }}>
              <Database size={22} />
            </div>
            <h5 className="editorial-heading mb-2" style={{ fontSize: '1.2rem' }}>
              Relational Integrity
            </h5>
            <p style={{ fontSize: '0.86rem', color: '#9CA9B8', lineHeight: 1.5, margin: 0 }}>
              Automatic enforcement of <code>payable = total - scholarship + penalty</code> and <code>pending = payable - paid</code> constraints without invalid states.
            </p>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="card-navy p-4 h-100 hover-lift">
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34D399', marginBottom: '16px' }}>
              <ShieldCheck size={22} />
            </div>
            <h5 className="editorial-heading mb-2" style={{ fontSize: '1.2rem' }}>
              Instant Settlement
            </h5>
            <p style={{ fontSize: '0.86rem', color: '#9CA9B8', lineHeight: 1.5, margin: 0 }}>
              Multi-channel checkout engine supporting UPI 2.0, debit/credit cards, and direct bank routing with atomic ledger locks.
            </p>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="card-navy p-4 h-100 hover-lift">
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.15)', border: '1px solid #38BDF8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38BDF8', marginBottom: '16px' }}>
              <Layers size={22} />
            </div>
            <h5 className="editorial-heading mb-2" style={{ fontSize: '1.2rem' }}>
              Editorial Motion
            </h5>
            <p style={{ fontSize: '0.86rem', color: '#9CA9B8', lineHeight: 1.5, margin: 0 }}>
              Cinematic typography, 60fps micro-interactions, gold accents, and WCAG AA accessibility with reduced motion support.
            </p>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="card-navy p-4 h-100 hover-lift">
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(200, 166, 70, 0.15)', border: '1px solid #C8A646', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D8B75C', marginBottom: '16px' }}>
              <Award size={22} />
            </div>
            <h5 className="editorial-heading mb-2" style={{ fontSize: '1.2rem' }}>
              Official Receipts
            </h5>
            <p style={{ fontSize: '0.86rem', color: '#9CA9B8', lineHeight: 1.5, margin: 0 }}>
              Digitally certified printable and downloadable PDF receipts with authentic university bursar endorsements and watermarks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (!isAuthenticated) {
    return (
      <div style={{ background: '#071A2F', color: '#FFFDF8', minHeight: '100vh' }}>
        <LandingNavbar />
        <main style={{ paddingTop: '80px' }}>
          {content}
        </main>
        <LandingFooter />
      </div>
    );
  }

  return content;
};

export default AboutPage;
