import React, { useState, useEffect } from 'react';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { ScrollProgress } from '../../components/landing/ScrollProgress';
import { LoadingScreen } from '../../components/landing/LoadingScreen';

// 13 Landing Sections
import { HeroSection } from './sections/HeroSection';
import { IntroductionSection } from './sections/IntroductionSection';
import { ProblemSection } from './sections/ProblemSection';
import { EcosystemSection } from './sections/EcosystemSection';
import { FinancialClaritySection } from './sections/FinancialClaritySection';
import { StudentExperienceSection } from './sections/StudentExperienceSection';
import { AdminExperienceSection } from './sections/AdminExperienceSection';
import { PaymentJourneySection } from './sections/PaymentJourneySection';
import { SecuritySection } from './sections/SecuritySection';
import { DatabaseIntelligenceSection } from './sections/DatabaseIntelligenceSection';
import { WhyEduPaySection } from './sections/WhyEduPaySection';
import { FinalCTASection } from './sections/FinalCTASection';
import { LandingFooter } from './sections/LandingFooter';

export const LandingPage = () => {
  const [showLoadingScreen, setShowLoadingScreen] = useState(() => {
    // Only show once per browser session
    return !sessionStorage.getItem('edupay_intro_seen');
  });

  const handleLoadingComplete = () => {
    sessionStorage.setItem('edupay_intro_seen', 'true');
    setShowLoadingScreen(false);
  };

  return (
    <div className="landing-page-root" style={{ background: '#0A0A0A', color: '#FFFDF8', position: 'relative', overflowX: 'hidden' }}>
      {/* Scroll progress indicator */}
      {showLoadingScreen && <LoadingScreen onComplete={handleLoadingComplete} />}

      {/* Thin Gold Scroll Progress Bar */}
      <ScrollProgress />

      {/* Public Landing Navbar */}
      <LandingNavbar />

      {/* SECTION 01 — HERO */}
      <HeroSection />

      {/* SECTION 02 — INTRODUCTION */}
      <IntroductionSection />

      {/* SECTION 03 — THE PROBLEM */}
      <ProblemSection />

      {/* SECTION 04 — EDUPAY ECOSYSTEM */}
      <EcosystemSection />

      {/* SECTION 05 — FINANCIAL CLARITY */}
      <FinancialClaritySection />

      {/* SECTION 06 — STUDENT EXPERIENCE */}
      <StudentExperienceSection />

      {/* SECTION 07 — ADMIN EXPERIENCE */}
      <AdminExperienceSection />

      {/* SECTION 08 — PAYMENT JOURNEY */}
      <PaymentJourneySection />

      {/* SECTION 09 — SECURITY */}
      <SecuritySection />

      {/* SECTION 10 — DATABASE INTELLIGENCE */}
      <DatabaseIntelligenceSection />

      {/* SECTION 11 — WHY EDUPAY */}
      <WhyEduPaySection />

      {/* SECTION 12 — FINAL CTA */}
      <FinalCTASection />

      {/* SECTION 13 — FOOTER */}
      <LandingFooter />
    </div>
  );
};

export default LandingPage;
