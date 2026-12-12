import React, { useState } from 'react';
import {
  FileCheck,
  Download,
  Printer,
  Calendar,
  CreditCard,
  Building2,
  ShieldCheck,
  Eye,
  FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import { downloadReceiptPdf, downloadConsolidatedReceiptsPdf } from '../../services/pdfReceiptService';

export const ReceiptsPage = () => {
  const { currentUser } = useAuth();
  const { students, payments } = useData();
  const { addToast } = useToast();
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const student = students.find(s => s.id === (currentUser?.id || 'STU1001')) || students[0];
  const studentPayments = payments.filter(p => p.studentId === student.id || p.rollNo === student.rollNo);

  const handleDownloadAll = () => {
    downloadConsolidatedReceiptsPdf(studentPayments, student.name);
    addToast('Consolidated annual receipts downloaded as PDF.');
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Official Digital Receipts Archive"
        subtitle={`Legally compliant, digitally signed fee vouchers for ${student.name} (${student.rollNo})`}
        breadcrumbs={[
          { label: 'Student Portal', link: '/student/dashboard' },
          { label: 'Receipts Repository' }
        ]}
        actions={
          studentPayments.length > 0 && (
            <button onClick={handleDownloadAll} className="btn-edupay-primary">
              <Download size={16} />
              <span>Download Consolidated Bundle</span>
            </button>
          )
        }
      />

      {/* Receipts Grid */}
      {studentPayments.length === 0 ? (
        <div className="card-navy text-center py-5">
          <FileText size={48} color="#9CA9B8" className="mx-auto mb-3" />
          <h4 className="editorial-heading" style={{ fontSize: '1.4rem' }}>
            No Receipts Generated Yet
          </h4>
          <p style={{ color: '#9CA9B8', maxWidth: '420px', margin: '0 auto 1.5rem auto' }}>
            Once you settle full or partial fees, digitally certified institutional receipts will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {studentPayments.map((p) => (
            <div key={p.id} className="col-12 col-md-6 col-lg-4">
              <div
                className="card-almond h-100 d-flex flex-column justify-content-between hover-lift"
                style={{
                  border: '1.5px solid rgba(200, 166, 70, 0.4)',
                  position: 'relative'
                }}
              >
                {/* Top Badge */}
                <div>
                  <div className="d-flex align-items-center justify-content-between pb-3 border-bottom" style={{ borderColor: 'rgba(21, 21, 21, 0.15)' }}>
                    <div className="d-flex align-items-center gap-2">
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          background: '#151515',
                          color: '#D8B75C',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: '700'
                        }}
                      >
                        E
                      </div>
                      <div>
                        <div style={{ fontWeight: '700', color: '#151515', fontSize: '0.9rem' }}>{p.receiptNo}</div>
                        <div style={{ fontSize: '0.72rem', color: '#6B7C93' }}>Official University Voucher</div>
                      </div>
                    </div>

                    <span className="badge-status badge-status-paid" style={{ fontSize: '0.68rem' }}>
                      ✓ VERIFIED
                    </span>
                  </div>

                  {/* Body Info */}
                  <div className="py-3 d-flex flex-column gap-2" style={{ fontSize: '0.86rem' }}>
                    <div className="d-flex justify-content-between">
                      <span style={{ color: '#6B7C93' }}>Amount Settled:</span>
                      <strong style={{ color: '#151515', fontSize: '1.2rem', fontFamily: 'var(--font-mono)' }}>
                        ₹{p.amount.toLocaleString('en-IN')}
                      </strong>
                    </div>

                    <div className="d-flex justify-content-between">
                      <span style={{ color: '#6B7C93' }}>Fee Head:</span>
                      <strong style={{ color: '#151515', textAlign: 'right', maxWidth: '60%' }}>{p.feeType}</strong>
                    </div>

                    <div className="d-flex justify-content-between">
                      <span style={{ color: '#6B7C93' }}>Payment Date:</span>
                      <span style={{ color: '#151515', fontWeight: '600' }}>{p.paymentDate}</span>
                    </div>

                    <div className="d-flex justify-content-between">
                      <span style={{ color: '#6B7C93' }}>Transaction ID:</span>
                      <span style={{ color: '#151515', fontFamily: 'var(--font-mono)', fontWeight: '600' }}>{p.id}</span>
                    </div>

                    <div className="d-flex justify-content-between">
                      <span style={{ color: '#6B7C93' }}>Mode:</span>
                      <span style={{ color: '#151515', fontWeight: '600' }}>{p.paymentMethod}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-top d-flex gap-2" style={{ borderColor: 'rgba(21, 21, 21, 0.15)' }}>
                  <button
                    onClick={() => setSelectedReceipt(p)}
                    className="btn-edupay-primary flex-fill"
                    style={{ fontSize: '0.84rem', minHeight: '38px', padding: '0.5rem 0.8rem' }}
                  >
                    <Eye size={15} />
                    <span>View & Print</span>
                  </button>

                  <button
                    onClick={() => {
                      downloadReceiptPdf(p);
                      addToast(`Downloaded ${p.receiptNo || p.id}.pdf`);
                    }}
                    className="btn-icon-gold"
                    style={{ width: '38px', height: '38px', minWidth: '38px', background: '#151515', color: '#D8B75C' }}
                    title="Direct PDF Download"
                  >
                    <Download size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Receipt Modal */}
      <ReceiptModal
        receipt={selectedReceipt}
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};
