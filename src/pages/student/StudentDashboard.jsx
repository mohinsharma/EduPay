import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Receipt,
  History,
  FileCheck,
  Calendar,
  Award,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Clock,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { MetricCard } from '../../components/common/MetricCard';
import { FeeBreakdownCard } from '../../components/student/FeeBreakdownCard';
import { ReceiptModal } from '../../components/common/ReceiptModal';

export const StudentDashboard = () => {
  const { currentUser } = useAuth();
  const { students, payments } = useData();
  const navigate = useNavigate();
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Find active student data
  const student = students.find(s => s.id === (currentUser?.id || 'STU1001')) || students[0];
  const studentPayments = payments.filter(p => p.studentId === student.id || p.rollNo === student.rollNo);

  const studentFirstName = student?.name ? student.name.split(' ')[0] : 'Student';

  return (
    <div className="container-xl py-4 py-lg-5">
      {/* Editorial Cinematic Hero */}
      <div className="mb-4 mb-lg-5 anim-fade-in-up">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span style={{ fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D8B75C' }}>
                Apex University Student Financial Portal
              </span>
              <span className="badge-status badge-gold" style={{ fontSize: '0.68rem' }}>
                {student.courseCode} • SEMESTER {student.semester}
              </span>
            </div>
            <h1 className="editorial-heading" style={{ fontSize: '2.8rem', letterSpacing: '-0.03em' }}>
              Good morning, <span className="editorial-gold">{studentFirstName}.</span>
            </h1>
            <p style={{ color: '#9CA9B8', fontSize: '1.05rem', margin: 0 }}>
              Here's your comprehensive academic ledger and fee governance overview.
            </p>
          </div>

          {/* Quick Pay CTA button */}
          {student.pendingAmount > 0 ? (
            <Link to="/student/payment" className="btn-edupay-primary">
              <CreditCard size={18} />
              Pay Outstanding Dues
            </Link>
          ) : (
            <div
              style={{
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: '#34D399',
                padding: '10px 18px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: '600'
              }}
            >
              <CheckCircle2 size={18} />
              <span>All Semester Fees Cleared</span>
            </div>
          )}
        </div>
      </div>

      {/* Top 4 Financial Metric Cards (Section 9) */}
      <div className="row g-3 g-lg-4 mb-4 mb-lg-5">
        <div className="col-12 col-sm-6 col-lg-3 anim-fade-in-up stagger-1">
          <MetricCard
            title="Total Assigned Fees"
            value={student.totalFee}
            subtitle={`${student.courseCode} Semester ${student.semester} Annual Fee`}
            icon={<Receipt size={22} />}
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3 anim-fade-in-up stagger-2">
          <MetricCard
            title="Total Paid"
            value={student.paidAmount}
            subtitle={`${studentPayments.length} Settled Transactions`}
            icon={<CheckCircle2 size={22} />}
            badge={student.paidAmount > 0 ? 'Verified in DBMS' : 'No Payments'}
            badgeColor="badge-status-paid"
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3 anim-fade-in-up stagger-3">
          <MetricCard
            title="Pending Dues"
            value={student.pendingAmount}
            subtitle={student.pendingAmount === 0 ? 'Zero Balance Remaining' : 'Post Scholarship / Penalty'}
            icon={<Clock size={22} />}
            badge={student.feeStatus}
            badgeColor={student.feeStatus === 'PAID' ? 'badge-status-paid' : 'badge-status-partial'}
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3 anim-fade-in-up stagger-4">
          <MetricCard
            title="Next Due Date"
            value={student.pendingAmount > 0 ? '30 SEP 2026' : 'Cleared'}
            subtitle={student.pendingAmount > 0 ? '25 Days remaining' : 'No dues scheduled'}
            icon={<Calendar size={22} />}
            isCount={false}
          />
        </div>
      </div>

      {/* Primary Student Actions (Section 11) */}
      <div className="mb-4 mb-lg-5 anim-fade-in-up stagger-3">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h4 className="editorial-heading mb-0" style={{ fontSize: '1.4rem' }}>
            Primary Actions
          </h4>
          <span style={{ fontSize: '0.8rem', color: '#9CA9B8' }}>Direct 1-click access</span>
        </div>

        <div className="row g-2 g-md-3">
          <div className="col-6 col-md-4 col-lg-2">
            <Link
              to="/student/payment"
              className="card-navy hover-lift text-decoration-none d-flex flex-column align-items-center text-center p-3 h-100"
              style={{ border: '1px solid rgba(200, 166, 70, 0.4)' }}
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'var(--gold-gradient)',
                  color: '#0A0A0A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '10px'
                }}
              >
                <CreditCard size={22} />
              </div>
              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#FFFDF8' }}>
                PAY NOW
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', marginTop: '2px' }}>
                UPI / Card / Netbanking
              </div>
            </Link>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <Link
              to="/student/fees"
              className="card-navy hover-lift text-decoration-none d-flex flex-column align-items-center text-center p-3 h-100"
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(20, 58, 99, 0.7)',
                  color: '#D8B75C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '10px',
                  border: '1px solid rgba(200, 166, 70, 0.2)'
                }}
              >
                <Receipt size={22} />
              </div>
              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#FFFDF8' }}>
                VIEW FEES
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', marginTop: '2px' }}>
                Complete Breakdown
              </div>
            </Link>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <Link
              to="/student/payments"
              className="card-navy hover-lift text-decoration-none d-flex flex-column align-items-center text-center p-3 h-100"
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(20, 58, 99, 0.7)',
                  color: '#D8B75C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '10px',
                  border: '1px solid rgba(200, 166, 70, 0.2)'
                }}
              >
                <History size={22} />
              </div>
              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#FFFDF8' }}>
                PAYMENT HISTORY
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', marginTop: '2px' }}>
                Past Transactions
              </div>
            </Link>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <Link
              to="/student/receipts"
              className="card-navy hover-lift text-decoration-none d-flex flex-column align-items-center text-center p-3 h-100"
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(20, 58, 99, 0.7)',
                  color: '#D8B75C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '10px',
                  border: '1px solid rgba(200, 166, 70, 0.2)'
                }}
              >
                <FileCheck size={22} />
              </div>
              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#FFFDF8' }}>
                RECEIPTS
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', marginTop: '2px' }}>
                Download & Print
              </div>
            </Link>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <Link
              to="/student/due-dates"
              className="card-navy hover-lift text-decoration-none d-flex flex-column align-items-center text-center p-3 h-100"
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(20, 58, 99, 0.7)',
                  color: '#D8B75C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '10px',
                  border: '1px solid rgba(200, 166, 70, 0.2)'
                }}
              >
                <Calendar size={22} />
              </div>
              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#FFFDF8' }}>
                DUE DATES
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', marginTop: '2px' }}>
                Milestone Timelines
              </div>
            </Link>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <Link
              to="/student/scholarships"
              className="card-navy hover-lift text-decoration-none d-flex flex-column align-items-center text-center p-3 h-100"
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(20, 58, 99, 0.7)',
                  color: '#D8B75C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '10px',
                  border: '1px solid rgba(200, 166, 70, 0.2)'
                }}
              >
                <Award size={22} />
              </div>
              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#FFFDF8' }}>
                SCHOLARSHIP
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', marginTop: '2px' }}>
                Grants & Waivers
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Large Visual Fee Overview (Section 10) */}
      <div className="mb-4 mb-lg-5 anim-fade-in-up stagger-4">
        <FeeBreakdownCard student={student} />
      </div>

      {/* Recent Transactions & Payment Ledger */}
      <div className="anim-fade-in-up stagger-5">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h4 className="editorial-heading mb-0" style={{ fontSize: '1.4rem' }}>
              Recent Transactions
            </h4>
            <p style={{ fontSize: '0.84rem', color: '#9CA9B8', margin: 0 }}>
              Live digital receipts registered in Apex University DBMS ledger
            </p>
          </div>

          <Link to="/student/payments" className="btn-edupay-secondary py-1 px-3" style={{ fontSize: '0.82rem' }}>
            <span>View All History</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="table-edupay-container">
          <div className="table-responsive">
            <table className="table-edupay">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Fee Description</th>
                  <th>Date & Time</th>
                  <th>Payment Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th className="text-end">Official Receipt</th>
                </tr>
              </thead>
              <tbody>
                {studentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4" style={{ color: '#9CA9B8' }}>
                      No payment transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  studentPayments.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: '#D8B75C' }}>
                        {p.id}
                      </td>
                      <td style={{ fontWeight: '500' }}>
                        {p.feeType}
                      </td>
                      <td style={{ color: '#9CA9B8', fontSize: '0.84rem' }}>
                        {p.paymentDate}
                      </td>
                      <td>
                        <span className="badge-status badge-status-neutral" style={{ fontSize: '0.72rem' }}>
                          {p.paymentMethod}
                        </span>
                      </td>
                      <td style={{ fontWeight: '700', fontFamily: 'var(--font-mono)', color: '#FFFDF8' }}>
                        ₹{p.amount.toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className="badge-status badge-status-paid">
                          ✓ {p.status}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          onClick={() => setSelectedReceipt(p)}
                          className="btn-edupay-secondary py-1 px-2"
                          style={{ fontSize: '0.76rem', minHeight: '32px' }}
                        >
                          <FileText size={13} /> {p.receiptNo}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Digital Receipt Modal */}
      <ReceiptModal
        receipt={selectedReceipt}
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};
