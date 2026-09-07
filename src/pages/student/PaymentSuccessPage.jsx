import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  FileText,
  ArrowRight,
  ShieldCheck,
  Calendar,
  CreditCard,
  Building2,
  Printer,
  Share2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { useToast } from '../../context/ToastContext';

export const PaymentSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [showReceipt, setShowReceipt] = useState(false);

  const payment = location.state?.payment || {
    id: 'TXN100010',
    studentName: 'Aarav Sharma',
    rollNo: 'CS2024001',
    course: 'CSE (Sem 6)',
    amount: 35000,
    paymentMethod: 'UPI',
    paymentDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    receiptNo: 'RCPT-2026-00110',
    feeType: 'Full Outstanding Semester Settlement',
    status: 'SUCCESS'
  };

  // Restrained tasteful confetti on mount
  useEffect(() => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#C8A646', '#D8B75C', '#10B981', '#151515']
      });
    } catch (e) {
      // Ignored in reduced motion environments
    }
  }, []);

  return (
    <div className="container-xl py-5 d-flex justify-content-center">
      <div
        className="card-navy anim-scale-in p-4 p-md-5 text-center"
        style={{
          maxWidth: '620px',
          width: '100%',
          border: '1.5px solid var(--gold-primary)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), 0 0 35px rgba(200, 166, 70, 0.2)'
        }}
      >
        {/* Animated Checkmark Badge */}
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '2px solid #10B981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto',
            boxShadow: '0 0 30px rgba(16, 185, 129, 0.3)'
          }}
          className="anim-pulse-gold"
        >
          <CheckCircle2 size={44} color="#10B981" />
        </div>

        <div style={{ fontSize: '0.8rem', fontWeight: '800', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#D8B75C' }}>
          Payment Clearance Confirmed
        </div>

        <h2 className="editorial-heading my-2" style={{ fontSize: '2.4rem' }}>
          Payment Successful
        </h2>

        <p style={{ color: '#9CA9B8', fontSize: '0.95rem', maxWidth: '440px', margin: '0 auto 1.5rem auto' }}>
          Your fee payment has been verified and settled into Apex University's DBMS ledger.
        </p>

        {/* Transaction Card */}
        <div
          className="card-almond text-start p-3 p-md-4 mb-4"
          style={{ border: '1px solid rgba(200, 166, 70, 0.4)' }}
        >
          <div className="d-flex justify-content-between align-items-center pb-3 border-bottom" style={{ borderColor: 'rgba(21, 21, 21, 0.15)' }}>
            <div>
              <span style={{ fontSize: '0.74rem', color: '#6B7C93', textTransform: 'uppercase' }}>Amount Paid</span>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#151515', fontFamily: 'var(--font-mono)' }}>
                ₹{payment.amount.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="text-end">
              <span className="badge-status badge-status-paid" style={{ fontSize: '0.72rem' }}>
                ✓ {payment.status}
              </span>
              <div style={{ fontSize: '0.75rem', color: '#151515', fontWeight: '700', marginTop: '4px' }}>
                {payment.receiptNo}
              </div>
            </div>
          </div>

          <div className="row g-2 pt-3" style={{ fontSize: '0.84rem' }}>
            <div className="col-6">
              <span style={{ color: '#6B7C93' }}>Transaction ID:</span>
              <div style={{ fontWeight: '700', color: '#151515', fontFamily: 'var(--font-mono)' }}>{payment.id}</div>
            </div>

            <div className="col-6">
              <span style={{ color: '#6B7C93' }}>Payment Method:</span>
              <div style={{ fontWeight: '700', color: '#151515' }}>{payment.paymentMethod}</div>
            </div>

            <div className="col-6">
              <span style={{ color: '#6B7C93' }}>Date & Time:</span>
              <div style={{ fontWeight: '600', color: '#151515' }}>{payment.paymentDate}</div>
            </div>

            <div className="col-6">
              <span style={{ color: '#6B7C93' }}>Student:</span>
              <div style={{ fontWeight: '600', color: '#151515' }}>{payment.studentName}</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mb-3">
          <button
            onClick={() => setShowReceipt(true)}
            className="btn-edupay-primary flex-fill"
          >
            <FileText size={18} />
            <span>View & Download Receipt</span>
          </button>

          <Link
            to="/student/dashboard"
            className="btn-edupay-secondary flex-fill"
          >
            <span>Back to Dashboard</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div style={{ fontSize: '0.75rem', color: '#9CA9B8' }}>
          <ShieldCheck size={14} color="#D8B75C" className="me-1 inline" />
          A copy has been dispatched to your university email address.
        </div>
      </div>

      {/* Official Receipt Modal */}
      <ReceiptModal
        receipt={payment}
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
      />
    </div>
  );
};
