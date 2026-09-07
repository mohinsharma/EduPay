import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';

/**
 * HeroSection — Full-viewport cinematic hero with:
 * - Animated grid background
 * - Line-by-line heading reveal
 * - Abstract SVG financial data visualization
 * - Staggered CTAs
 */
export const HeroSection = () => {
  const svgRef = useRef(null);

  // Subtle parallax on SVG vis
  useEffect(() => {
    const onMouseMove = (e) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rx = (e.clientX / window.innerWidth - 0.5) * 12;
      const ry = (e.clientY / window.innerHeight - 0.5) * 8;
      svg.style.transform = `translate(${rx}px, ${ry}px)`;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  return (
    <section className="hero-section" id="overview" aria-label="EduPay hero">
      {/* Grid background */}
      <div className="hero-grid-bg" aria-hidden="true" />

      {/* Gold accent line */}
      <div
        className="hero-gold-line"
        aria-hidden="true"
        style={{ width: '100%', top: '72px' }}
      />

      {/* Radial glow */}
      <div aria-hidden="true" style={{
        position: 'absolute',
        top: '30%',
        left: '55%',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(ellipse at center, rgba(200,166,70,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
        transform: 'translate(-50%, -50%)'
      }} />

      {/* Main content */}
      <div className="hero-content">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>

          {/* LEFT — text */}
          <div>
            {/* Eyebrow */}
            <div className="hero-eyebrow" aria-label="Category label">
              Institutional Fee Architecture
            </div>

            {/* Heading */}
            <h1 className="landing-h1 hero-heading-wrap" aria-label="EduPay — Payments simplified for education">
              <span className="hero-heading-line">PAYMENTS,</span>
              <span className="hero-heading-line" style={{ color: 'var(--gold-light)', fontStyle: 'italic' }}>SIMPLIFIED</span>
              <span className="hero-heading-line">FOR EDUCATION.</span>
            </h1>

            {/* Subtext */}
            <p className="hero-sub">
              One intelligent platform for student fees, payments,
              scholarships, receipts and complete financial clarity.
            </p>

            {/* CTAs */}
            <div className="hero-ctas">
              <button
                onClick={() => document.getElementById('introduction')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn-hero-primary"
                id="hero-explore-btn"
                style={{ cursor: 'pointer', border: 'none' }}
              >
                <span>Explore EduPay</span> <ArrowRight size={16} />
              </button>
              <Link
                to="/login"
                className="btn-hero-secondary"
                id="hero-login-btn"
                style={{ textDecoration: 'none' }}
              >
                Login
              </Link>
            </div>

            {/* Stats row */}
            <div style={{
              display: 'flex', gap: '2.5rem', marginTop: '3rem',
              opacity: 0, animation: 'fadeInUp 0.6s ease both', animationDelay: '2s'
            }}>
              {[
                { val: '8+', label: 'Enrolled Students' },
                { val: '₹7.4L', label: 'Total Fee Pool' },
                { val: '3', label: 'Departments' },
              ].map(stat => (
                <div key={stat.label}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-white)', letterSpacing: '-0.02em' }}>{stat.val}</div>
                  <div style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-dim)', marginTop: '2px' }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — Abstract financial visualization */}
          <div
            ref={svgRef}
            aria-hidden="true"
            className="anim-hero-float"
            style={{
              opacity: 0,
              animation: 'scaleIn 1s ease both',
              animationDelay: '1.2s',
              transition: 'transform 0.3s ease',
            }}
          >
            <HeroVisualization />
          </div>
        </div>
      </div>

      {/* Mobile: only show text in a single column */}
      <style>{`
        @media (max-width: 900px) {
          .hero-content > div {
            grid-template-columns: 1fr !important;
          }
          .hero-content > div > div:last-child {
            display: none !important;
          }
        }
      `}</style>

      {/* Scroll hint */}
      <div className="hero-scroll-hint" aria-hidden="true">
        <span>Scroll</span>
        <div className="hero-scroll-arrow" />
      </div>
    </section>
  );
};

/**
 * Abstract SVG financial data visualization — original design.
 * Nodes, lines, floating UI cards, gold accents.
 */
const HeroVisualization = () => {
  const nodes = [
    { cx: 240, cy: 120, r: 5, delay: 0 },
    { cx: 320, cy: 80, r: 3, delay: 0.3 },
    { cx: 380, cy: 160, r: 4, delay: 0.6 },
    { cx: 180, cy: 200, r: 3, delay: 0.9 },
    { cx: 420, cy: 240, r: 6, delay: 0.2 },
    { cx: 300, cy: 280, r: 4, delay: 0.5 },
    { cx: 150, cy: 320, r: 3, delay: 0.8 },
    { cx: 360, cy: 350, r: 5, delay: 0.1 },
    { cx: 220, cy: 380, r: 3, delay: 0.4 },
    { cx: 450, cy: 320, r: 4, delay: 0.7 },
  ];

  const lines = [
    { x1: 240, y1: 120, x2: 320, y2: 80 },
    { x1: 320, y1: 80, x2: 380, y2: 160 },
    { x1: 380, y1: 160, x2: 420, y2: 240 },
    { x1: 180, y1: 200, x2: 240, y2: 120 },
    { x1: 180, y1: 200, x2: 300, y2: 280 },
    { x1: 300, y1: 280, x2: 360, y2: 350 },
    { x1: 150, y1: 320, x2: 300, y2: 280 },
    { x1: 420, y1: 240, x2: 450, y2: 320 },
    { x1: 360, y1: 350, x2: 220, y2: 380 },
    { x1: 360, y1: 350, x2: 450, y2: 320 },
  ];

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '520px', marginLeft: 'auto' }}>
      <svg
        viewBox="0 0 520 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: 'auto', overflow: 'visible' }}
        aria-hidden="true"
      >
        {/* Background grid */}
        <defs>
          <pattern id="heroGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(200,166,70,0.06)" strokeWidth="0.5" />
          </pattern>
          <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C8A646" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#C8A646" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width="520" height="480" fill="url(#heroGrid)" opacity="0.5" />

        {/* Connection lines */}
        {lines.map((line, i) => (
          <line
            key={i}
            x1={line.x1} y1={line.y1}
            x2={line.x2} y2={line.y2}
            stroke="rgba(200,166,70,0.2)"
            strokeWidth="0.8"
            strokeDasharray="4 4"
            style={{
              animation: `fadeIn 0.5s ease both`,
              animationDelay: `${1.5 + i * 0.1}s`
            }}
          />
        ))}

        {/* Nodes */}
        {nodes.map((node, i) => (
          <g key={i} style={{ animation: `scaleIn 0.4s ease both`, animationDelay: `${1.3 + node.delay}s` }}>
            <circle cx={node.cx} cy={node.cy} r={node.r * 3} fill="rgba(200,166,70,0.05)" />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill="#C8A646" filter="url(#glow)" />
          </g>
        ))}

        {/* Central hub circle */}
        <g style={{ animation: 'scaleIn 0.6s ease both', animationDelay: '1.0s' }}>
          <circle cx="300" cy="240" r="50" fill="none" stroke="rgba(200,166,70,0.15)" strokeWidth="1" strokeDasharray="6 4" />
          <circle cx="300" cy="240" r="35" fill="rgba(10,10,10,0.9)" stroke="rgba(200,166,70,0.35)" strokeWidth="1" />
          <text x="300" y="235" textAnchor="middle" fill="#C8A646" fontSize="9" fontFamily="var(--font-sans)" fontWeight="700" letterSpacing="2" textTransform="uppercase">
            EDU
          </text>
          <text x="300" y="249" textAnchor="middle" fill="#D8B75C" fontSize="9" fontFamily="var(--font-sans)" fontWeight="700" letterSpacing="2">
            PAY
          </text>
        </g>

        {/* Floating data cards */}
        {/* Fee card */}
        <g style={{ animation: 'fadeInUp 0.5s ease both', animationDelay: '1.6s' }}
          transform="translate(30, 40)">
          <rect width="130" height="52" rx="8" fill="rgba(21,21,21,0.95)" stroke="rgba(200,166,70,0.3)" strokeWidth="0.8" />
          <text x="12" y="20" fill="rgba(156,169,184,0.8)" fontSize="7.5" fontFamily="var(--font-sans)" fontWeight="600" letterSpacing="1.5">TOTAL FEES</text>
          <text x="12" y="40" fill="#FFFDF8" fontSize="16" fontFamily="var(--font-display)" fontWeight="700">₹7,40,000</text>
        </g>

        {/* Collection card */}
        <g style={{ animation: 'fadeInUp 0.5s ease both', animationDelay: '1.9s' }}
          transform="translate(360, 30)">
          <rect width="130" height="52" rx="8" fill="rgba(21,21,21,0.95)" stroke="rgba(16,185,129,0.3)" strokeWidth="0.8" />
          <text x="12" y="20" fill="rgba(156,169,184,0.8)" fontSize="7.5" fontFamily="var(--font-sans)" fontWeight="600" letterSpacing="1.5">COLLECTED</text>
          <text x="12" y="40" fill="#34D399" fontSize="16" fontFamily="var(--font-display)" fontWeight="700">₹4,68,000</text>
        </g>

        {/* Pending card */}
        <g style={{ animation: 'fadeInRight 0.5s ease both', animationDelay: '2.1s' }}
          transform="translate(370, 390)">
          <rect width="130" height="52" rx="8" fill="rgba(21,21,21,0.95)" stroke="rgba(179,38,30,0.3)" strokeWidth="0.8" />
          <text x="12" y="20" fill="rgba(179,38,30,0.9)" fontSize="7.5" fontFamily="var(--font-sans)" fontWeight="600" letterSpacing="1.5">PENDING</text>
          <text x="12" y="40" fill="#B3261E" fontSize="16" fontFamily="var(--font-display)" fontWeight="700">₹2,72,000</text>
        </g>

        {/* Students card */}
        <g style={{ animation: 'fadeInLeft 0.5s ease both', animationDelay: '2.0s' }}
          transform="translate(10, 390)">
          <rect width="130" height="52" rx="8" fill="rgba(21,21,21,0.95)" stroke="rgba(200,166,70,0.25)" strokeWidth="0.8" />
          <text x="12" y="20" fill="rgba(156,169,184,0.8)" fontSize="7.5" fontFamily="var(--font-sans)" fontWeight="600" letterSpacing="1.5">STUDENTS</text>
          <text x="12" y="40" fill="#FFFDF8" fontSize="16" fontFamily="var(--font-display)" fontWeight="700">8 Active</text>
        </g>

        {/* Subtle arc */}
        <path
          d="M 100 460 Q 260 420 420 460"
          stroke="rgba(200,166,70,0.08)"
          strokeWidth="1"
          fill="none"
          style={{ animation: 'fadeIn 1s ease both', animationDelay: '2.3s' }}
        />
      </svg>
    </div>
  );
};

export default HeroSection;
