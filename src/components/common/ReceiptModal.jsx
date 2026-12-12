import React, { useRef } from 'react';
import {
  X,
  Printer,
  Download,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Building2,
  QrCode
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { downloadReceiptPdf } from '../../services/pdfReceiptService';

export const ReceiptModal = ({ receipt, isOpen, onClose }) => {
  const receiptRef = useRef(null);
  const { addToast } = useToast();

  if (!isOpen || !receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    downloadReceiptPdf(receipt);
    addToast(`Official e-receipt ${receipt.receiptNo || receipt.id} downloaded as PDF.`);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(4, 15, 30, 0.85)',
        backdropFilter: 'blur(10px)',
        zIndex: 2500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        overflowY: 'auto'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '680px',
          background: '#0A0A0A',
          border: '1px solid rgba(200, 166, 70, 0.4)',
          borderRadius: '16px',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 40px rgba(200, 166, 70, 0.2)',
          overflow: 'hidden'
        }}
        className="anim-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Actions */}
        <div
          className="d-flex align-items-center justify-content-between p-3 px-4 border-bottom no-print"
          style={{ background: '#151515', borderColor: 'rgba(200, 166, 70, 0.2)' }}
        >
          <div className="d-flex align-items-center gap-2">
            <FileText size={20} color="#D8B75C" />
            <span style={{ fontWeight: '600', color: '#FFFDF8', fontSize: '1rem' }}>
              University Fee Receipt: {receipt.receiptNo}
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              onClick={handlePrint}
              className="btn-edupay-secondary py-1 px-3"
              style={{ fontSize: '0.8rem', minHeight: '36px' }}
            >
              <Printer size={14} /> Print
            </button>
            <button
              onClick={handleDownload}
              className="btn-edupay-primary py-1 px-3"
              style={{ fontSize: '0.8rem', minHeight: '36px' }}
            >
              <Download size={14} /> Download PDF
            </button>
            <button
              onClick={onClose}
              className="btn-icon-gold"
              style={{ width: '36px', height: '36px', minWidth: '36px' }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Official Printable Receipt Document */}
        <div
          ref={receiptRef}
          className="receipt-printable p-4 p-md-5"
          style={{
            background: 'var(--surface-almond)',
            color: '#151515',
            position: 'relative',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}
        >
          {/* Subtle Watermark */}
          <div
            style={{
              position: 'absolute',
              top: '40%',
              left: '50%',
              transform: 'translate(-50%, -50%) rotate(-30deg)',
              fontSize: '4.5rem',
              fontWeight: '900',
              color: 'rgba(200, 166, 70, 0.07)',
              letterSpacing: '0.2em',
              pointerEvents: 'none',
              userSelect: 'none',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-serif)'
            }}
          >
            EDUPAY
          </div>

          {/* Receipt Header */}
          <div className="d-flex align-items-start justify-content-between border-bottom pb-4 mb-4" style={{ borderColor: 'rgba(21, 21, 21, 0.15)' }}>
            <div className="d-flex align-items-center gap-3">
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '10px',
                  background: '#151515',
                  border: '2px solid #C8A646',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D8B75C',
                  fontSize: '1.75rem',
                  fontWeight: '700',
                  fontFamily: 'var(--font-serif)'
                }}
              >
                E
              </div>
              <div>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontWeight: '700', margin: 0, color: '#151515', fontSize: '1.4rem' }}>
                  EDUPAY INSTITUTIONAL FINANCE
                </h4>
                <div style={{ fontSize: '0.78rem', color: '#4A5B6E', letterSpacing: '0.04em' }}>
                  Office of the Bursar & Student Accounts Wing • Accredited Grade A++
                </div>
                <div style={{ fontSize: '0.74rem', color: '#6B7C93' }}>
                  Central Campus, Bengaluru - 560001, Karnataka, India
                </div>
              </div>
            </div>

            <div className="text-end">
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: '#065F46',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  border: '1px solid rgba(16, 185, 129, 0.4)'
                }}
              >
                <CheckCircle2 size={13} /> PAID & VERIFIED
              </div>
              <div style={{ fontSize: '0.75rem', color: '#4A5B6E', marginTop: '6px' }}>
                Receipt No: <strong style={{ color: '#151515' }}>{receipt.receiptNo}</strong>
              </div>
            </div>
          </div>

          {/* Student & Payment Metadata Grid */}
          <div className="row g-3 mb-4" style={{ fontSize: '0.86rem' }}>
            <div className="col-6 col-sm-3">
              <div style={{ color: '#6B7C93', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Student Name</div>
              <div style={{ fontWeight: '700', color: '#151515' }}>{receipt.studentName}</div>
            </div>

            <div className="col-6 col-sm-3">
              <div style={{ color: '#6B7C93', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Roll Number</div>
              <div style={{ fontWeight: '700', color: '#151515', fontFamily: 'var(--font-mono)' }}>{receipt.rollNo}</div>
            </div>

            <div className="col-6 col-sm-3">
              <div style={{ color: '#6B7C93', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Course & Sem</div>
              <div style={{ fontWeight: '700', color: '#151515' }}>{receipt.course}</div>
            </div>

            <div className="col-6 col-sm-3">
              <div style={{ color: '#6B7C93', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Academic Year</div>
              <div style={{ fontWeight: '700', color: '#151515' }}>2026-2027</div>
            </div>

            <div className="col-6 col-sm-3">
              <div style={{ color: '#6B7C93', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Transaction ID</div>
              <div style={{ fontWeight: '700', color: '#151515', fontFamily: 'var(--font-mono)' }}>{receipt.id}</div>
            </div>

            <div className="col-6 col-sm-3">
              <div style={{ color: '#6B7C93', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Payment Date</div>
              <div style={{ fontWeight: '700', color: '#151515' }}>{receipt.paymentDate}</div>
            </div>

            <div className="col-6 col-sm-3">
              <div style={{ color: '#6B7C93', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Payment Mode</div>
              <div style={{ fontWeight: '700', color: '#151515' }}>{receipt.paymentMethod}</div>
            </div>

            <div className="col-6 col-sm-3">
              <div style={{ color: '#6B7C93', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Reference / UTR</div>
              <div style={{ fontWeight: '600', color: '#151515', fontSize: '0.78rem', wordBreak: 'break-all' }}>{receipt.referenceNo || 'EDUPAY/2026/TXN889'}</div>
            </div>
          </div>

          {/* Fee Itemization Table */}
          <div className="mb-4">
            <div style={{ fontWeight: '700', fontSize: '0.86rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#151515', marginBottom: '8px' }}>
              Fee Itemization Breakdown
            </div>
            <table className="table table-sm table-bordered" style={{ borderColor: 'rgba(21, 21, 21, 0.15)', fontSize: '0.86rem' }}>
              <thead style={{ background: '#E6D3B3', color: '#151515' }}>
                <tr>
                  <th style={{ padding: '8px 12px' }}>#</th>
                  <th style={{ padding: '8px 12px' }}>Description / Head of Account</th>
                  <th className="text-end" style={{ padding: '8px 12px' }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody style={{ background: '#FFFDF8' }}>
                <tr>
                  <td style={{ padding: '8px 12px' }}>1</td>
                  <td style={{ padding: '8px 12px' }}>Tuition & Academic Instructional Fee</td>
                  <td className="text-end" style={{ padding: '8px 12px', fontWeight: '600' }}>
                    ₹{(receipt.breakdown?.tuition || Math.round(receipt.amount * 0.65)).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 12px' }}>2</td>
                  <td style={{ padding: '8px 12px' }}>Examination, Assessment & Evaluation</td>
                  <td className="text-end" style={{ padding: '8px 12px', fontWeight: '600' }}>
                    ₹{(receipt.breakdown?.exam || Math.round(receipt.amount * 0.10)).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 12px' }}>3</td>
                  <td style={{ padding: '8px 12px' }}>Hostel, Campus Facilities & Utilities</td>
                  <td className="text-end" style={{ padding: '8px 12px', fontWeight: '600' }}>
                    ₹{(receipt.breakdown?.hostel || Math.round(receipt.amount * 0.25)).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr style={{ background: '#F8E8D0', fontWeight: '700', fontSize: '0.95rem' }}>
                  <td colSpan={2} style={{ padding: '10px 12px', color: '#151515' }}>
                    TOTAL AMOUNT RECEIVED & SETTLED
                  </td>
                  <td className="text-end" style={{ padding: '10px 12px', color: '#151515' }}>
                    ₹{receipt.amount.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Signatures & Security Footer */}
          <div className="d-flex align-items-end justify-content-between pt-4 border-top" style={{ borderColor: 'rgba(21, 21, 21, 0.15)' }}>
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <ShieldCheck size={16} color="#151515" />
                <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#151515' }}>
                  Digitally Authenticated by EDUPAY DBMS
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#4A5B6E', maxWidth: '320px', lineHeight: 1.3 }}>
                This is a computer-generated institutional receipt valid for university fee compliance, income tax rebates, and semester clearance.
              </div>
            </div>

            <div className="text-center" style={{ minWidth: '150px' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', fontStyle: 'italic', color: '#151515', marginBottom: '2px' }}>
                R. Kulkarni
              </div>
              <div style={{ height: '1px', background: '#151515', width: '120px', margin: '0 auto 4px auto' }} />
              <div style={{ fontSize: '0.72rem', fontWeight: '700', color: '#151515', textTransform: 'uppercase' }}>
                Finance Controller
              </div>
              <div style={{ fontSize: '0.65rem', color: '#6B7C93' }}>University Finance</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
