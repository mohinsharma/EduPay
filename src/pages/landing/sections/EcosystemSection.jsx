import React, { useState } from 'react';
import { SectionReveal } from '../../../components/common/SectionReveal';

const ecosystemNodes = [
  { id: 'student',     label: 'STUDENT',     desc: 'Personal fee accounts, payment history, scholarship tracking.', color: '#B3261E', angle: -90, dist: 160 },
  { id: 'admin',       label: 'ADMIN',        desc: 'Complete institutional control, student management, audit trails.', color: '#C8A646', angle: -30, dist: 160 },
  { id: 'payments',    label: 'PAYMENTS',     desc: 'UPI, cards, net banking — instant settlements with receipts.', color: '#34D399', angle: 30,  dist: 160 },
  { id: 'fees',        label: 'FEES',         desc: 'Structured fee architecture with department-wise breakdowns.', color: '#FBBF24', angle: 90,  dist: 160 },
  { id: 'scholarships',label: 'SCHOLARSHIPS', desc: 'Merit and need-based scholarship grants and fee reductions.', color: '#FAF9F6', angle: 150, dist: 160 },
  { id: 'receipts',    label: 'RECEIPTS',     desc: 'Instant digital receipts — printable, verifiable, DBMS-backed.', color: '#B8B8B8', angle: 210, dist: 160 },
  { id: 'reports',     label: 'REPORTS',      desc: 'Live analytics, collection rates, departmental performance.', color: '#D8B75C', angle: 270, dist: 160 },
];

const CENTER = { x: 260, y: 260 };
const toRad = (deg) => (deg * Math.PI) / 180;

/**
 * EcosystemSection — Interactive SVG node-diagram showing EduPay's ecosystem.
 * Hover a node to activate it and dim others.
 */
export const EcosystemSection = () => {
  const [activeNode, setActiveNode] = useState(null);

  const getNodePos = (node) => ({
    x: CENTER.x + node.dist * Math.cos(toRad(node.angle)),
    y: CENTER.y + node.dist * Math.sin(toRad(node.angle)),
  });

  const activeData = ecosystemNodes.find(n => n.id === activeNode);

  return (
    <section className="ecosystem-section landing-section" id="platform-ecosystem" aria-label="EduPay Ecosystem" style={{ background: '#0A0A0A' }}>
      <div className="landing-container">

        {/* Header */}
        <SectionReveal variant="up">
          <div className="section-eyebrow">The Ecosystem</div>
          <h2 className="landing-h2" style={{ maxWidth: '600px' }}>
            Every component,<br />
            <span style={{ color: 'var(--gold-light)', fontStyle: 'italic' }}>seamlessly connected.</span>
          </h2>
          <p className="landing-body" style={{ maxWidth: '480px', marginTop: '1.25rem' }}>
            EduPay is not just a payment tool. It is a complete educational financial ecosystem
            built on a relational database architecture.
          </p>
        </SectionReveal>

        {/* Desktop/Tablet Diagram */}
        <div className="d-none d-lg-grid" style={{ gridTemplateColumns: '1fr auto', gap: '4rem', alignItems: 'center', marginTop: '4rem' }}>

          {/* SVG diagram */}
          <SectionReveal variant="scale" delay={200} style={{ display: 'flex', justifyContent: 'center' }}>
            <svg
              viewBox="0 0 520 520"
              style={{ width: '100%', maxWidth: '480px', height: 'auto', overflow: 'visible' }}
              aria-label="EduPay ecosystem diagram"
              role="img"
            >
              <defs>
                <filter id="ecosystemGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              {/* Connection lines */}
              {ecosystemNodes.map((node) => {
                const pos = getNodePos(node);
                const isActive = activeNode === node.id;
                const isAny = activeNode !== null;
                return (
                  <line
                    key={node.id + '-line'}
                    x1={CENTER.x} y1={CENTER.y}
                    x2={pos.x} y2={pos.y}
                    stroke={isActive ? node.color : 'rgba(255,255,255,0.1)'}
                    strokeWidth={isActive ? 1.5 : 0.8}
                    strokeDasharray={isActive ? '0' : '5 4'}
                    opacity={isAny && !isActive ? 0.2 : 1}
                    style={{ transition: 'all 0.3s ease' }}
                  />
                );
              })}

              {/* Center node */}
              <g>
                <circle cx={CENTER.x} cy={CENTER.y} r="52" fill="none" stroke="rgba(200,166,70,0.2)" strokeWidth="1" strokeDasharray="8 5" />
                <circle cx={CENTER.x} cy={CENTER.y} r="40" fill="#151515" stroke="rgba(200,166,70,0.45)" strokeWidth="1.5" />
                <text x={CENTER.x} y={CENTER.y - 6} textAnchor="middle" fill="#FFFDF8" fontSize="11" fontFamily="var(--font-display)" fontWeight="700" letterSpacing="1">EDU</text>
                <text x={CENTER.x} y={CENTER.y + 10} textAnchor="middle" fill="#C8A646" fontSize="11" fontFamily="var(--font-display)" fontWeight="700" letterSpacing="1">PAY</text>
              </g>

              {/* Outer nodes */}
              {ecosystemNodes.map((node) => {
                const pos = getNodePos(node);
                const isActive = activeNode === node.id;
                const isAny = activeNode !== null;
                return (
                  <g
                    key={node.id}
                    className="ecosystem-node"
                    onClick={() => setActiveNode(isActive ? null : node.id)}
                    onMouseEnter={() => setActiveNode(node.id)}
                    onMouseLeave={() => setActiveNode(null)}
                    opacity={isAny && !isActive ? 0.35 : 1}
                    style={{ transition: 'opacity 0.3s ease' }}
                    role="button"
                    aria-label={`${node.label}: ${node.desc}`}
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setActiveNode(isActive ? null : node.id)}
                  >
                    <circle
                      cx={pos.x} cy={pos.y} r="30"
                      fill="#151515"
                      stroke={isActive ? node.color : '#2B2B2B'}
                      strokeWidth={isActive ? 1.5 : 1}
                      className="eco-node-circle"
                      filter={isActive ? 'url(#ecosystemGlow)' : undefined}
                      style={{ transition: 'all 0.3s ease' }}
                    />
                    <text
                      x={pos.x} y={pos.y + 4}
                      textAnchor="middle"
                      fill={isActive ? node.color : '#9CA9B8'}
                      fontSize="7.5"
                      fontFamily="var(--font-sans)"
                      fontWeight="700"
                      letterSpacing="1.2"
                      style={{ transition: 'fill 0.3s ease', pointerEvents: 'none' }}
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </SectionReveal>

          {/* Description panel */}
          <SectionReveal variant="right" delay={400} style={{ minWidth: '260px', maxWidth: '340px' }}>
            <div style={{
              padding: '2rem',
              border: '1px solid #2B2B2B',
              borderRadius: 'var(--radius-lg)',
              background: '#151515',
              minHeight: '200px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              transition: 'all 0.4s ease'
            }}>
              {activeData ? (
                <div className="anim-fade-in">
                  <div style={{
                    display: 'inline-block',
                    fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em',
                    textTransform: 'uppercase', padding: '0.25rem 0.75rem',
                    background: `${activeData.color}1A`,
                    color: activeData.color,
                    borderRadius: '4px',
                    border: `1px solid ${activeData.color}40`,
                    marginBottom: '1rem'
                  }}>
                    {activeData.label}
                  </div>
                  <p style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '1rem',
                    color: 'var(--text-light)',
                    lineHeight: 1.65
                  }}>
                    {activeData.desc}
                  </p>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.75rem', opacity: 0.4 }}>◎</div>
                  <p style={{ fontSize: '0.9rem', fontFamily: 'var(--font-sans)', lineHeight: 1.5 }}>
                    Hover or tap a node to explore the EduPay ecosystem.
                  </p>
                </div>
              )}
            </div>
          </SectionReveal>
        </div>

        {/* Mobile / Small Tablet: clean vertical list with zero overlap */}
        <div className="d-lg-none" style={{ marginTop: '2.5rem' }}>
          {ecosystemNodes.map(node => (
            <div key={node.id} style={{
              display: 'flex', alignItems: 'flex-start', gap: '1rem',
              padding: '1rem 0',
              borderBottom: '1px solid rgba(200,166,70,0.08)'
            }}>
              <div style={{
                width: '8px', height: '8px', borderRadius: '50%',
                background: node.color, flexShrink: 0, marginTop: '6px'
              }} />
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.1em', color: node.color, marginBottom: '0.25rem' }}>
                  {node.label}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {node.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default EcosystemSection;
