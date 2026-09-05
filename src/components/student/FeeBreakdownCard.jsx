import React from 'react';
import { Layers, ShieldCheck, AlertCircle, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FeeBreakdownCard = ({ student, showPayCta = true }) => {
  if (!student) return null;

  const tuition = Number(student.tuition || 0);
  const exam = Number(student.exam || 0);
  const library = Number(student.library || 0);
  const hostel = Number(student.hostel || 0);
  const other = Number(student.other || 0);
  const total = Number(student.totalFee || 0);
  const scholarship = Number(student.scholarshipAmount || 0);
  const penalty = Number(student.penaltyAmount || 0);
  const payable = Number(student.payableAmount || 0);
  const paid = Number(student.paidAmount || 0);
  const pending = Number(student.pendingAmount || 0);

  const percentPaid = payable > 0 ? Math.min(100, Math.round((paid / payable) * 100)) : 100;

  return (
    <div className="card-navy">
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <span style={{ fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#D8B75C' }}>
              Academic Year 2026-2027
            </span>
            <span className={`badge-status ${student.feeStatus === 'PAID' ? 'badge-status-paid' : (student.feeStatus === 'PARTIAL' ? 'badge-status-partial' : 'badge-status-pending')}`}>
              {student.feeStatus}
            </span>
          </div>
          <h3 className="editorial-heading mt-1 mb-0" style={{ fontSize: '1.6rem' }}>
            Fee Structure & Balance Breakdown
          </h3>
        </div>

        {showPayCta && pending > 0 && (
          <Link to="/student/payment" className="btn-edupay-primary">
            Pay Balance (₹{pending.toLocaleString('en-IN')})
            <ArrowUpRight size={16} />
          </Link>
        )}
      </div>

      {/* Progress Visualization */}
      <div className="mb-4 p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.7)', border: '1px solid rgba(200, 166, 70, 0.2)' }}>
        <div className="d-flex align-items-center justify-content-between mb-2" style={{ fontSize: '0.85rem' }}>
          <div>
            <span style={{ color: '#9CA9B8' }}>Settlement Progress: </span>
            <strong style={{ color: '#FFFDF8' }}>{percentPaid}% Settled</strong>
          </div>
          <div style={{ color: '#D8B75C', fontWeight: '600' }}>
            ₹{paid.toLocaleString('en-IN')} of ₹{payable.toLocaleString('en-IN')}
          </div>
        </div>

        <div style={{ width: '100%', height: '12px', background: 'rgba(20, 58, 99, 0.7)', borderRadius: '6px', overflow: 'hidden', position: 'relative' }}>
          <div
            style={{
              width: `${percentPaid}%`,
              height: '100%',
              background: percentPaid === 100 ? '#10B981' : 'linear-gradient(90deg, #C8A646 0%, #D8B75C 100%)',
              borderRadius: '6px',
              transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: '0 0 10px rgba(200, 166, 70, 0.5)'
            }}
          />
        </div>
      </div>

      {/* Fee Items List */}
      <div className="row g-4">
        {/* Left column: Heads of fee */}
        <div className="col-12 col-lg-6">
          <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D8B75C', marginBottom: '12px' }}>
            Assigned Fee Heads
          </div>
          <div className="d-flex flex-column gap-2" style={{ fontSize: '0.9rem' }}>
            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(14, 43, 79, 0.4)' }}>
              <span style={{ color: '#E2E8F0' }}>Tuition & Instructional Fee</span>
              <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{tuition.toLocaleString('en-IN')}</strong>
            </div>
            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(14, 43, 79, 0.4)' }}>
              <span style={{ color: '#E2E8F0' }}>Examination & Assessment</span>
              <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{exam.toLocaleString('en-IN')}</strong>
            </div>
            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(14, 43, 79, 0.4)' }}>
              <span style={{ color: '#E2E8F0' }}>Library & Digital Journal Access</span>
              <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{library.toLocaleString('en-IN')}</strong>
            </div>
            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(14, 43, 79, 0.4)' }}>
              <span style={{ color: '#E2E8F0' }}>Hostel & Residential Amenities</span>
              <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{hostel.toLocaleString('en-IN')}</strong>
            </div>
            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(14, 43, 79, 0.4)' }}>
              <span style={{ color: '#E2E8F0' }}>Other Campus Facilities & Lab</span>
              <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{other.toLocaleString('en-IN')}</strong>
            </div>
            <div className="d-flex align-items-center justify-content-between p-2 rounded border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)', fontWeight: '700' }}>
              <span style={{ color: '#D8B75C' }}>Total Gross Assigned</span>
              <span style={{ color: '#FFFDF8', fontSize: '1.05rem', fontFamily: 'var(--font-mono)' }}>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Right column: Adjustments and final balances */}
        <div className="col-12 col-lg-6">
          <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D8B75C', marginBottom: '12px' }}>
            Adjustments & Net Ledger
          </div>
          <div className="d-flex flex-column gap-2" style={{ fontSize: '0.9rem' }}>
            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <div>
                <span style={{ color: '#34D399', fontWeight: '600' }}>(-) Scholarship Grant</span>
                {student.scholarshipName && (
                  <div style={{ fontSize: '0.72rem', color: '#9CA9B8' }}>{student.scholarshipName}</div>
                )}
              </div>
              <strong style={{ color: '#34D399', fontFamily: 'var(--font-mono)' }}>- ₹{scholarship.toLocaleString('en-IN')}</strong>
            </div>

            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: penalty > 0 ? 'rgba(239, 68, 68, 0.08)' : 'rgba(14, 43, 79, 0.4)', border: penalty > 0 ? '1px solid rgba(239, 68, 68, 0.25)' : 'none' }}>
              <div>
                <span style={{ color: penalty > 0 ? '#F87171' : '#E2E8F0', fontWeight: '600' }}>(+) Late Penalty Surcharge</span>
                {student.penaltyReason && (
                  <div style={{ fontSize: '0.72rem', color: '#F87171' }}>{student.penaltyReason}</div>
                )}
              </div>
              <strong style={{ color: penalty > 0 ? '#F87171' : '#FFFDF8', fontFamily: 'var(--font-mono)' }}>+ ₹{penalty.toLocaleString('en-IN')}</strong>
            </div>

            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(200, 166, 70, 0.1)', border: '1px solid rgba(200, 166, 70, 0.3)' }}>
              <span style={{ color: '#D8B75C', fontWeight: '700' }}>Net Payable Amount</span>
              <strong style={{ color: '#FFFDF8', fontSize: '1.1rem', fontFamily: 'var(--font-mono)' }}>₹{payable.toLocaleString('en-IN')}</strong>
            </div>

            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(14, 43, 79, 0.6)' }}>
              <span style={{ color: '#34D399', fontWeight: '600' }}>Amount Settled / Paid</span>
              <strong style={{ color: '#34D399', fontFamily: 'var(--font-mono)' }}>₹{paid.toLocaleString('en-IN')}</strong>
            </div>

            <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: pending > 0 ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.12)', border: pending > 0 ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)' }}>
              <span style={{ color: pending > 0 ? '#FBBF24' : '#34D399', fontWeight: '800' }}>Remaining Outstanding Dues</span>
              <strong style={{ color: pending > 0 ? '#FBBF24' : '#34D399', fontSize: '1.25rem', fontFamily: 'var(--font-mono)' }}>₹{pending.toLocaleString('en-IN')}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
