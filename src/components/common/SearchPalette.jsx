import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  User,
  CreditCard,
  FileCheck,
  GraduationCap,
  Layers,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { useData } from '../../context/DataContext';

export const SearchPalette = ({ isOpen, onClose, onSelectReceipt }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { students, payments, scholarships, feeStructures } = useData();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Global keyboard shortcut (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // If we have an opener prop, parent will trigger
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Filtered search results
  const q = query.toLowerCase().trim();

  const filteredStudents = q
    ? students.filter(s =>
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.rollNo || '').toLowerCase().includes(q) ||
        String(s.courseCode || '').toLowerCase().includes(q)
      )
    : students.slice(0, 3);

  const filteredPayments = q
    ? payments.filter(p =>
        String(p.id || '').toLowerCase().includes(q) ||
        String(p.receiptNo || '').toLowerCase().includes(q) ||
        String(p.studentName || '').toLowerCase().includes(q) ||
        String(p.paymentMethod || '').toLowerCase().includes(q)
      )
    : payments.slice(0, 3);

  const filteredScholarships = q
    ? scholarships.filter(s =>
        String(s.scholarshipName || '').toLowerCase().includes(q) ||
        String(s.studentName || '').toLowerCase().includes(q) ||
        String(s.id || '').toLowerCase().includes(q)
      )
    : [];

  const navigationPages = [
    { title: 'Student Dashboard', path: '/student/dashboard', category: 'Navigation', icon: <GraduationCap size={16} /> },
    { title: 'Fee Overview & Breakdown', path: '/student/fees', category: 'Navigation', icon: <Layers size={16} /> },
    { title: 'Online Payment Checkout', path: '/student/payment', category: 'Action', icon: <CreditCard size={16} /> },
    { title: 'Download Receipts', path: '/student/receipts', category: 'Navigation', icon: <FileCheck size={16} /> },
    { title: 'Admin Student Management', path: '/admin/students', category: 'Admin', icon: <User size={16} /> },
    { title: 'Financial Audit & Reports', path: '/admin/reports', category: 'Admin', icon: <Layers size={16} /> },
  ].filter(p => !q || p.title.toLowerCase().includes(q));

  const handleSelectPage = (path) => {
    navigate(path);
    onClose();
  };

  const handleSelectPayment = (payment) => {
    if (onSelectReceipt) {
      onSelectReceipt(payment);
    } else {
      navigate('/student/payments');
    }
    onClose();
  };

  const handleSelectStudent = (student) => {
    navigate('/admin/students');
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(4, 15, 30, 0.8)',
        backdropFilter: 'blur(12px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh',
        paddingLeft: '1rem',
        paddingRight: '1rem'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          background: '#0A0A0A',
          border: '1px solid rgba(200, 166, 70, 0.4)',
          borderRadius: '16px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7), 0 0 30px rgba(200, 166, 70, 0.2)',
          overflow: 'hidden'
        }}
        className="anim-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: '1px solid rgba(200, 166, 70, 0.2)',
            background: '#151515'
          }}
        >
          <Search size={20} color="#D8B75C" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students, roll numbers, transactions, receipts, pages... (ESC to exit)"
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              color: '#FFFDF8',
              fontSize: '1rem',
              outline: 'none',
              fontFamily: 'var(--font-sans)'
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ background: 'none', border: 'none', color: '#9CA9B8', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
          )}
          <span
            style={{
              fontSize: '0.72rem',
              background: 'rgba(200, 166, 70, 0.15)',
              border: '1px solid rgba(200, 166, 70, 0.3)',
              color: '#D8B75C',
              padding: '2px 6px',
              borderRadius: '4px'
            }}
          >
            ESC
          </span>
        </div>

        {/* Results Body */}
        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '12px 16px' }}>
          {/* Quick Pages */}
          {navigationPages.length > 0 && (
            <div className="mb-3">
              <div style={{ fontSize: '0.72rem', fontWeight: '700', letterSpacing: '0.08em', color: '#C8A646', textTransform: 'uppercase', marginBottom: '8px', paddingLeft: '8px' }}>
                Direct Navigation
              </div>
              {navigationPages.map((page, idx) => (
                <div
                  key={page.path}
                  onClick={() => handleSelectPage(page.path)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: 'rgba(14, 43, 79, 0.4)',
                    marginBottom: '4px',
                    color: '#FFFDF8',
                    transition: 'all 0.15s ease'
                  }}
                  className="hover-lift-sm"
                >
                  <div className="d-flex align-items-center gap-2">
                    <span style={{ color: '#D8B75C' }}>{page.icon}</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{page.title}</span>
                  </div>
                  <ArrowRight size={14} color="#9CA9B8" />
                </div>
              ))}
            </div>
          )}

          {/* Students Result */}
          {filteredStudents.length > 0 && (
            <div className="mb-3">
              <div style={{ fontSize: '0.72rem', fontWeight: '700', letterSpacing: '0.08em', color: '#C8A646', textTransform: 'uppercase', marginBottom: '8px', paddingLeft: '8px' }}>
                Students ({filteredStudents.length})
              </div>
              {filteredStudents.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleSelectStudent(s)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: 'rgba(14, 43, 79, 0.4)',
                    marginBottom: '4px',
                    color: '#FFFDF8'
                  }}
                  className="hover-lift-sm"
                >
                  <div className="d-flex align-items-center gap-3">
                    <img src={s.avatar} alt={s.name} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: '600' }}>{s.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#9CA9B8' }}>{s.rollNo} • {s.courseCode} Sem {s.semester}</div>
                    </div>
                  </div>
                  <div className="text-end">
                    <span className={`badge-status ${s.feeStatus === 'PAID' ? 'badge-status-paid' : (s.feeStatus === 'PARTIAL' ? 'badge-status-partial' : 'badge-status-pending')}`}>
                      {s.feeStatus}
                    </span>
                    <div style={{ fontSize: '0.75rem', color: '#D8B75C', marginTop: '2px' }}>
                      Pending: ₹{s.pendingAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Payments & Receipts */}
          {filteredPayments.length > 0 && (
            <div className="mb-2">
              <div style={{ fontSize: '0.72rem', fontWeight: '700', letterSpacing: '0.08em', color: '#C8A646', textTransform: 'uppercase', marginBottom: '8px', paddingLeft: '8px' }}>
                Transactions & Receipts
              </div>
              {filteredPayments.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectPayment(p)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: 'rgba(14, 43, 79, 0.4)',
                    marginBottom: '4px',
                    color: '#FFFDF8'
                  }}
                  className="hover-lift-sm"
                >
                  <div className="d-flex align-items-center gap-2">
                    <CreditCard size={16} color="#D8B75C" />
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: '600' }}>
                        {p.id} • {p.studentName}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#9CA9B8' }}>
                        {p.paymentDate} via {p.paymentMethod}
                      </div>
                    </div>
                  </div>
                  <div className="text-end">
                    <div style={{ fontWeight: '700', color: '#FFFDF8', fontSize: '0.9rem' }}>
                      ₹{p.amount.toLocaleString('en-IN')}
                    </div>
                    <span style={{ fontSize: '0.72rem', color: '#34D399' }}>✓ {p.receiptNo}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredStudents.length === 0 && filteredPayments.length === 0 && navigationPages.length === 0 && (
            <div className="text-center py-4" style={{ color: '#9CA9B8' }}>
              <p>No matches found for "{query}".</p>
              <span style={{ fontSize: '0.8rem' }}>Try searching by Roll Number (e.g. CS2024001) or Transaction ID (e.g. TXN100001).</span>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div
          style={{
            background: '#0A0A0A',
            padding: '8px 16px',
            borderTop: '1px solid rgba(200, 166, 70, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            color: '#9CA9B8'
          }}
        >
          <span>Use <kbd style={{ background: '#202020', color: '#D8B75C', padding: '1px 5px', borderRadius: '3px' }}>↑</kbd> <kbd style={{ background: '#202020', color: '#D8B75C', padding: '1px 5px', borderRadius: '3px' }}>↓</kbd> to navigate</span>
          <span>Press <kbd style={{ background: '#202020', color: '#D8B75C', padding: '1px 5px', borderRadius: '3px' }}>ESC</kbd> to close</span>
        </div>
      </div>
    </div>
  );
};
