import React from 'react';

export const PageHeader = ({
  title,
  subtitle,
  badge,
  breadcrumbs = [],
  actions
}) => {
  return (
    <div className="mb-4 pb-2">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="breadcrumb" className="mb-2">
          <ol className="breadcrumb mb-0" style={{ fontSize: '0.78rem' }}>
            {breadcrumbs.map((bc, idx) => (
              <li
                key={idx}
                className={`breadcrumb-item ${idx === breadcrumbs.length - 1 ? 'active' : ''}`}
                style={{ color: idx === breadcrumbs.length - 1 ? '#D8B75C' : '#9CA9B8' }}
              >
                {bc.link ? (
                  <a href={bc.link} style={{ color: '#9CA9B8', textDecoration: 'none' }}>
                    {bc.label}
                  </a>
                ) : (
                  bc.label
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div>
          <div className="d-flex align-items-center gap-3">
            <h1
              className="editorial-heading mb-0"
              style={{ fontSize: '2.1rem', letterSpacing: '-0.02em' }}
            >
              {title}
            </h1>
            {badge && (
              <span className="badge-status badge-gold" style={{ fontSize: '0.72rem' }}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mb-0 mt-1" style={{ color: '#9CA9B8', fontSize: '0.95rem' }}>
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {actions}
          </div>
        )}
      </div>

      <hr className="gold-divider my-3" />
    </div>
  );
};
