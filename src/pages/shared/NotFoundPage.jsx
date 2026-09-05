import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="container-xl py-5 text-center d-flex flex-column align-items-center justify-content-center min-vh-50">
      <Compass size={64} color="#D8B75C" className="mb-3 anim-float" />
      <h1 className="editorial-heading mb-2" style={{ fontSize: '3rem' }}>
        404 - Page Not Found
      </h1>
      <p style={{ color: '#9CA9B8', maxWidth: '420px', marginBottom: '2rem' }}>
        The requested university portal module or ledger resource does not exist.
      </p>
      <Link to="/student/dashboard" className="btn-edupay-primary">
        <ArrowLeft size={16} />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
};
