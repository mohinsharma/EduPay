import React, { useState, useEffect, useRef } from 'react';
import { SectionReveal } from '../../../components/common/SectionReveal';
import { ShoppingCart, Eye, CreditCard, CheckCircle, FileText } from 'lucide-react';

const steps = [
  {
    id: 'select',
    label: 'Select Fee',
    icon: <ShoppingCart size={20} />,
    desc: 'Choose semester fee, partial installment, or custom amount. Scholarship deductions applied automatically.',
  },
  {
    id: 'review',
    label: 'Review',
    icon: <Eye size={20} />,
    desc: 'Review the complete payment summary: gross fee, scholarship benefit, previous payments, and final balance.',
  },
  {
    id: 'pay',
    label: 'Pay',
    icon: <CreditCard size={20} />,
    desc: 'Pay via UPI/QR, Debit/Credit Card, or Net Banking — all with zero transaction surcharge.',
  },
  {
    id: 'verify',
    label: 'Verify',
    icon: <CheckCircle size={20} />,
    desc: 'Transaction is atomically verified and recorded in the DBMS ledger. Student fee status updates instantly.',
  },
  {
    id: 'receipt',
    label: 'Receipt',
    icon: <FileText size={20} />,
    desc: 'Instant digital receipt generated. Download as PDF or print the official university fee receipt.',
  },
];

/**
 * PaymentJourneySection — Gold-line timeline showing the 5-step payment journey.
 * Steps animate sequentially when the section enters viewport.
 */
export const PaymentJourneySection = () => {
  const [activeStep, setActiveStep] = useState(-1);
  const [selectedStep, setSelectedStep] = useState(0);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (prefersReduced) {
            setActiveStep(steps.length - 1);
            return;
          }
          steps.forEach((_, i) => {
            setTimeout(() => setActiveStep(i), i * 500 + 300);
          });
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="journey-section landing-section" id="payments" aria-label="Payment journey">
      <div className="landing-container">

        {/* Header */}
        <SectionReveal variant="up">
          <div className="section-eyebrow">Payment Journey</div>
          <h2 className="landing-h2" style={{ maxWidth: '560px' }}>
            Five steps.<br />
            <span style={{ color: 'var(--gold-light)', fontStyle: 'italic' }}>Complete clarity.</span>
          </h2>
          <p className="landing-body" style={{ maxWidth: '480px', marginTop: '1rem' }}>
            From selecting a fee to downloading the receipt — EduPay makes every step
            transparent, instant, and permanently recorded.
          </p>
        </SectionReveal>

        {/* Timeline — desktop */}
        <div className="d-none d-md-block" style={{ marginTop: '4rem' }}>
          {/* Step circles + lines */}
          <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
            {steps.map((step, i) => (
              <React.Fragment key={step.id}>
                {/* Step node */}
                <div
                  className={`journey-step${activeStep >= i ? ' active' : ''}`}
                  style={{ flexBasis: '80px', flexShrink: 0, cursor: 'pointer' }}
                  onClick={() => setSelectedStep(i)}
                  role="button"
                  aria-label={`Step ${i + 1}: ${step.label}`}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedStep(i)}
                >
                  <div
                    className="journey-step-circle"
                    style={{
                      borderColor: selectedStep === i ? 'var(--gold-primary)' : undefined,
                      background: selectedStep === i ? 'rgba(200,166,70,0.15)' : undefined,
                      boxShadow: selectedStep === i ? '0 0 25px rgba(200,166,70,0.4)' : undefined,
                    }}
                  >
                    <span style={{ color: activeStep >= i ? 'var(--gold-primary)' : 'var(--text-dim)' }}>
                      {step.icon}
                    </span>
                  </div>
                  <span style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: activeStep >= i ? 'var(--text-light)' : 'var(--text-dim)',
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    transition: 'color 0.3s'
                  }}>
                    {step.label}
                  </span>
                </div>

                {/* Connecting line */}
                {i < steps.length - 1 && (
                  <div className="journey-line" style={{ flex: 1 }}>
                    <div className={`journey-line-fill${activeStep > i ? ' active' : ''}`}
                      style={{ transitionDelay: `${i * 500 + 600}ms` }}
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Step description */}
          <div style={{
            marginTop: '3rem',
            padding: '2rem 2.5rem',
            border: '1px solid rgba(200,166,70,0.2)',
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(21,21,21,0.7)',
            transition: 'all 0.4s ease',
            minHeight: '100px'
          }}>
            <div key={selectedStep} className="anim-fade-in">
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase',
                color: 'var(--gold-primary)', marginBottom: '0.75rem'
              }}>
                <span style={{ background: 'rgba(200,166,70,0.15)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                  STEP {selectedStep + 1} / {steps.length}
                </span>
                {steps[selectedStep].label}
              </div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', color: 'var(--text-light)', lineHeight: 1.65 }}>
                {steps[selectedStep].desc}
              </p>
            </div>
          </div>
        </div>

        {/* Mobile: Vertical list */}
        <div className="d-md-none" style={{ marginTop: '3rem', display: 'flex', flexDirection: 'column', gap: '0' }}>
          {steps.map((step, i) => (
            <div key={step.id} style={{ display: 'flex', gap: '1.5rem', paddingBottom: '2rem' }}>
              {/* Left: number + vertical line */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
                  border: `1.5px solid ${activeStep >= i ? 'var(--gold-primary)' : 'rgba(200,166,70,0.2)'}`,
                  background: activeStep >= i ? 'rgba(200,166,70,0.1)' : 'rgba(21,21,21,0.8)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: activeStep >= i ? 'var(--gold-primary)' : 'var(--text-dim)',
                  transition: 'all 0.4s ease'
                }}>
                  {step.icon}
                </div>
                {i < steps.length - 1 && (
                  <div style={{ width: '1px', flex: 1, background: 'rgba(200,166,70,0.15)', marginTop: '8px' }} />
                )}
              </div>
              {/* Right: content */}
              <div style={{ paddingTop: '8px' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold-primary)', marginBottom: '0.4rem' }}>
                  STEP {i + 1} — {step.label}
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default PaymentJourneySection;
