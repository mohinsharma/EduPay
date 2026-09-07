import React from 'react';
import { Link } from 'react-router-dom';

/**
 * EduPayLogo — Italian Renaissance Calligraphic "E" Brand Identity.
 *
 * Supports:
 * - variant: 'dark' (default) | 'light'
 * - size: 'sm' (32px) | 'md' (40px) | 'lg' (48px) | 'xl' (64px)
 * - showWordmark: boolean (default true)
 * - hideWordmarkOnMobile: boolean (default false)
 * - isLink: boolean (default true, navigates to "/" landing page)
 * - animated: boolean (progressive stroke/opacity reveal)
 */
export const EduPayLogo = ({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
  hideWordmarkOnMobile = false,
  isLink = true,
  animated = false,
  subtitle = 'Apex University',
  className = '',
  style = {}
}) => {
  const isLight = variant === 'light';

  // Dimensional scale
  const sizeMap = {
    sm: { box: 32, fontSize: '1.15rem', subSize: '0.55rem', rx: 7 },
    md: { box: 40, fontSize: '1.35rem', subSize: '0.62rem', rx: 9 },
    lg: { box: 48, fontSize: '1.55rem', subSize: '0.68rem', rx: 11 },
    xl: { box: 60, fontSize: '1.9rem', subSize: '0.75rem', rx: 14 }
  };

  const dim = typeof size === 'number'
    ? { box: size, fontSize: `${size * 0.035}rem`, subSize: '0.6rem', rx: size * 0.22 }
    : sizeMap[size] || sizeMap.md;

  // Colors
  const colors = isLight
    ? {
        containerBg: '#FAF9F6',
        containerBorder: '#E2E8F0',
        eFill: '#0A0A0A',
        wordEdu: '#0A0A0A',
        wordPay: '#0A0A0A',
        payAccent: '#785A14',
        subText: '#64748B',
        accentDot: '#785A14'
      }
    : {
        containerBg: '#07182D',
        containerBorder: 'rgba(200, 166, 70, 0.3)',
        eFill: '#FFFDF8',
        wordEdu: '#FFFDF8',
        wordPay: '#C8A646',
        payAccent: '#D8B75C',
        subText: '#9CA9B8',
        accentDot: '#D8B75C'
      };

  // SVG Calligraphic E Lettermark
  const LettermarkSVG = (
    <div
      style={{
        width: `${dim.box}px`,
        height: `${dim.box}px`,
        borderRadius: `${dim.rx}px`,
        background: colors.containerBg,
        border: `1.5px solid ${colors.containerBorder}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: isLight
          ? '0 2px 8px rgba(0, 0, 0, 0.04)'
          : '0 0 16px rgba(200, 166, 70, 0.2)',
        transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease'
      }}
      className="edupay-logo-box"
    >
      <svg
        viewBox="0 0 100 100"
        width={dim.box * 0.72}
        height={dim.box * 0.72}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ overflow: 'visible' }}
      >
        <g
          fill={colors.eFill}
          className={animated ? 'edupay-logo-animated-e' : ''}
        >
          {/* Classical Vertical Modulated Stem & Serif base */}
          <path d="M30 26C30 24.5 31.5 24 34 24H44C43.2 26.5 42 29 40 31V69C42 71 43.2 73.5 44 76H34C31.5 76 30 75.5 30 74V26Z" />

          {/* Sweeping Upper Renaissance Arm & Classical Flourish */}
          <path d="M38 24C44 24 55 23.5 64 27C69.5 29.2 73 33.5 71 37.5C69.2 41 64.5 40.5 62.5 37C60.5 33.5 56.5 30.5 49 30.5H38V24Z" />

          {/* Central Classical Crossbar with Chisel Diamond */}
          <path d="M38 47.5H54C58 47.5 61.5 46 63 49C61.5 52 58 50.5 54 50.5H38V47.5Z" />

          {/* Lower Sweeping Calligraphic Base Curve */}
          <path d="M38 69.5H52C61 69.5 67 72 72 67C73.5 65.5 75 67 74.5 69C73.5 73.5 67 76 56 76C46 76 40 76 38 76V69.5Z" />

          {/* Renaissance Terminal Accent Dot */}
          <circle cx="70" cy="30" r="2.2" fill={colors.accentDot} />
        </g>
      </svg>
    </div>
  );

  const BrandContent = (
    <div
      className={`d-inline-flex align-items-center gap-2 edupay-brand-unit ${className}`}
      style={{
        textDecoration: 'none',
        cursor: isLink ? 'pointer' : 'default',
        ...style
      }}
    >
      {LettermarkSVG}

      {showWordmark && (
        <div
          className={hideWordmarkOnMobile ? 'd-none d-sm-block' : ''}
          style={{ lineHeight: 1.15 }}
        >
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: dim.fontSize,
              fontWeight: '800',
              letterSpacing: '0.07em',
              color: colors.wordEdu,
              transition: 'color 0.2s ease'
            }}
          >
            EDU<span style={{ color: colors.wordPay }}>PAY</span>
          </div>
          {subtitle && (
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: dim.subSize,
                letterSpacing: '0.14em',
                color: colors.subText,
                textTransform: 'uppercase',
                marginTop: '1px'
              }}
            >
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (isLink) {
    return (
      <Link
        to="/"
        className="edupay-logo-link"
        aria-label="EduPay Home"
        style={{
          textDecoration: 'none',
          display: 'inline-flex',
          alignItems: 'center',
          outlineOffset: '4px'
        }}
      >
        {BrandContent}
      </Link>
    );
  }

  return BrandContent;
};

export default EduPayLogo;
