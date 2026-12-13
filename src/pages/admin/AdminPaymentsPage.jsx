import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  Filter,
  Download,
  FileText,
  Building2,
  CheckCircle2,
  Calendar,
  FileSpreadsheet
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { useToast } from '../../context/ToastContext';

export const AdminPaymentsPage = () => {
  const { payments } = useData();
  const { addToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMethod, setFilterMethod] = useState('ALL');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const matchesPaymentMethod = (rawMethod, filter) => {
    if (filter === 'ALL') return true;
    const m = String(rawMethod || '').toLowerCase();
    if (filter === 'UPI') return m.includes('upi') || m.includes('qr');
    if (filter === 'CARD') return m.includes('card') || m.includes('visa') || m.includes('mastercard') || m.includes('rupay');
    if (filter === 'NET BANKING') return m.includes('net bank') || m.includes('netbank') || m.includes('bank');
    return m.includes(filter.toLowerCase());
  };

  const filtered = payments.filter(p => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q ||
      String(p.id || '').toLowerCase().includes(q) ||
      String(p.studentName || '').toLowerCase().includes(q) ||
      String(p.rollNo || '').toLowerCase().includes(q) ||
      String(p.receiptNo || '').toLowerCase().includes(q) ||
      String(p.paymentMethod || '').toLowerCase().includes(q);

    const matchesMethod = matchesPaymentMethod(p.paymentMethod, filterMethod);

    return matchesSearch && matchesMethod;
  });

  const totalFilteredAmount = filtered.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const exportAuditReport = () => {
    const headers = ['Transaction ID', 'Receipt No', 'Student', 'Roll No', 'Method', 'Amount (INR)', 'Date', 'Status'];
    const rows = filtered.map((p) => [
      p.id,
      p.receiptNo || p.id,
      `"${String(p.studentName || '').replace(/"/g, '""')}"`,
      p.rollNo || '',
      `"${String(p.paymentMethod || '').replace(/"/g, '""')}"`,
      p.amount || 0,
      `"${String(p.paymentDate || '').replace(/"/g, '""')}"`,
      p.status || 'SUCCESS',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edupay_clearing_ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Institutional transaction ledger exported as CSV report.');
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Institutional Payment Ledger & Clearing"
        subtitle="Live audit trail of all student fee settlements, payment gateways, and bank reconciliation records"
        breadcrumbs={[
          { label: 'Admin Portal', link: '/admin/dashboard' },
          { label: 'Payment Transactions' }
        ]}
        actions={
          <button onClick={exportAuditReport} className="btn-edupay-primary">
            <FileSpreadsheet size={16} />
            <span>Export Clearing Ledger</span>
          </button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="card-navy mb-4 p-3">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-6">
            <div className="position-relative">
              <Search
                size={18}
                color="#D8B75C"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name, roll no, transaction ID, receipt #..."
                className="form-edupay-input ps-5"
              />
            </div>
          </div>

          <div className="col-12 col-md-4">
            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="form-edupay-select"
            >
              <option value="ALL">All Payment Methods</option>
              <option value="UPI">UPI / QR Gateway</option>
              <option value="CARD">Debit / Credit Card</option>
              <option value="NET BANKING">Net Banking Direct Debit</option>
            </select>
          </div>

          <div className="col-12 col-md-2 text-md-end">
            <span style={{ fontSize: '0.8rem', color: '#9CA9B8' }}>
              <strong>{filtered.length}</strong> Records
            </span>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="table-edupay-container">
        <div className="table-responsive">
          <table className="table-edupay">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Student Details</th>
                <th>Fee Head Description</th>
                <th>Settled Amount</th>
                <th>Mode</th>
                <th>Payment Date</th>
                <th>Bank Reference</th>
                <th>Status</th>
                <th className="text-end">Official Receipt</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-5" style={{ color: '#9CA9B8' }}>
                    No payment records match the search filter.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#D8B75C' }}>
                      {p.id}
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#FFFDF8' }}>{p.studentName}</div>
                      <div style={{ fontSize: '0.74rem', color: '#9CA9B8', fontFamily: 'var(--font-mono)' }}>
                        {p.rollNo} • {p.course}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.86rem' }}>
                      {p.feeType}
                    </td>
                    <td style={{ fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#34D399', fontSize: '1.05rem' }}>
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span className="badge-status badge-status-neutral" style={{ fontSize: '0.7rem' }}>
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td style={{ color: '#E2E8F0', fontSize: '0.84rem' }}>
                      {p.paymentDate}
                    </td>
                    <td style={{ fontSize: '0.74rem', color: '#9CA9B8', fontFamily: 'var(--font-mono)' }}>
                      {p.referenceNo}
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
                        <FileText size={13} />
                        <span>{p.receiptNo}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Footer */}
      <div className="mt-4 p-3 rounded d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2" style={{ background: 'rgba(14, 43, 79, 0.4)', border: '1px solid rgba(200, 166, 70, 0.2)' }}>
        <div style={{ fontSize: '0.88rem' }}>
          Total Volume in Current View: <strong>{filtered.length} settled payments</strong>
        </div>
        <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#34D399', fontFamily: 'var(--font-mono)' }}>
          Gross Collected Sum: ₹{totalFilteredAmount.toLocaleString('en-IN')}
        </div>
      </div>

      {/* Receipt Modal */}
      <ReceiptModal
        receipt={selectedReceipt}
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};
