import React from 'react';
import { AnimatedCounter } from './AnimatedCounter';

export const MetricCard = ({
  title,
  value,
  prefix = '₹',
  suffix = '',
  subtitle,
  icon,
  trend,
  trendType = 'up', // 'up' | 'down' | 'neutral'
  badge,
  badgeColor = 'badge-gold',
  isCount = false
}) => {
  return (
    <div className="metric-card h-100 d-flex flex-column justify-content-between">
      <div className="d-flex align-items-start justify-content-between mb-2">
        <div>
          <span style={{ fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#9CA9B8' }}>
            {title}
          </span>
          {badge && (
            <div className="mt-1">
              <span className={`badge-status ${badgeColor}`} style={{ fontSize: '0.68rem', padding: '0.2rem 0.6rem' }}>
                {badge}
              </span>
            </div>
          )}
        </div>
        {icon && (
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'rgba(20, 58, 99, 0.6)',
              border: '1px solid rgba(200, 166, 70, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D8B75C'
            }}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="my-2">
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '1.9rem',
            fontWeight: '800',
            letterSpacing: '-0.02em',
            color: '#FFFDF8',
            lineHeight: 1.1
          }}
        >
          {isCount ? (
            <AnimatedCounter value={value} suffix={suffix} />
          ) : typeof value === 'number' ? (
            <AnimatedCounter value={value} prefix={prefix} suffix={suffix} />
          ) : (
            <span>{value}</span>
          )}
        </div>

        {subtitle && (
          <div style={{ fontSize: '0.8rem', color: '#9CA9B8', marginTop: '6px' }}>
            {subtitle}
          </div>
        )}
      </div>

      {trend && (
        <div className="pt-2 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.1) !important', fontSize: '0.76rem' }}>
          <span
            style={{
              color: trendType === 'up' ? '#34D399' : (trendType === 'down' ? '#F87171' : '#9CA9B8'),
              fontWeight: '600'
            }}
          >
            {trend}
          </span>
        </div>
      )}
    </div>
  );
};
