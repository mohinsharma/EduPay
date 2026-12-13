import React, { useState } from 'react';
import {
  Search,
  Filter,
  Download,
  FileText,
  Calendar,
  CreditCard,
  CheckCircle2,
  ArrowUpDown,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { useToast } from '../../context/ToastContext';

export const PaymentHistoryPage = () => {
  const { currentUser } = useAuth();
  const { students, payments } = useData();
  const { addToast } = useToast();

  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMethod, setFilterMethod] = useState('ALL');
  const [sortBy, setSortBy] = useState('date-desc');

  const student = students.find(s => s.id === (currentUser?.id || 'STU1001')) || students[0];
  const studentPayments = payments.filter(p => p.studentId === student.id || p.rollNo === student.rollNo);

  const matchesPaymentMethod = (rawMethod, filter) => {
    if (filter === 'ALL') return true;
    const m = String(rawMethod || '').toLowerCase();
    if (filter === 'UPI') return m.includes('upi') || m.includes('qr');
    if (filter === 'CARD') return m.includes('card') || m.includes('visa') || m.includes('mastercard') || m.includes('rupay');
    if (filter === 'NET BANKING') return m.includes('net bank') || m.includes('netbank') || m.includes('bank');
    return m.includes(filter.toLowerCase());
  };

  // Filter & Search Logic
  const filtered = studentPayments.filter(p => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q ||
      String(p.id || '').toLowerCase().includes(q) ||
      String(p.receiptNo || '').toLowerCase().includes(q) ||
      String(p.feeType || '').toLowerCase().includes(q) ||
      String(p.referenceNo || '').toLowerCase().includes(q) ||
      String(p.paymentMethod || '').toLowerCase().includes(q);

    const matchesMethod = matchesPaymentMethod(p.paymentMethod, filterMethod);

    return matchesSearch && matchesMethod;
  });

  // Sort Logic
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'amount-desc') return Number(b.amount || 0) - Number(a.amount || 0);
    if (sortBy === 'amount-asc') return Number(a.amount || 0) - Number(b.amount || 0);
    if (sortBy === 'date-asc') return new Date(a.paymentDate || 0) - new Date(b.paymentDate || 0);
    return new Date(b.paymentDate || 0) - new Date(a.paymentDate || 0);
  });

  const exportCSV = () => {
    const headers = ['Transaction ID', 'Receipt No', 'Fee Head', 'Method', 'Amount (INR)', 'Date', 'Status'];
    const rows = sorted.map((p) => [
      p.id,
      p.receiptNo || p.id,
      `"${String(p.feeType || '').replace(/"/g, '""')}"`,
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
    a.download = `edupay_payment_history_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Payment history exported as CSV spreadsheet.');
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Payment & Transaction History"
        subtitle={`Complete verified transaction history for ${student.name} (${student.rollNo})`}
        breadcrumbs={[
          { label: 'Student Portal', link: '/student/dashboard' },
          { label: 'Payment History' }
        ]}
        actions={
          <button onClick={exportCSV} className="btn-edupay-secondary">
            <FileSpreadsheet size={16} />
            <span>Export Statement (CSV)</span>
          </button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="card-navy mb-4 p-3">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-5">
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
                placeholder="Search transaction ID, receipt #, or fee head..."
                className="form-edupay-input ps-5"
              />
            </div>
          </div>

          <div className="col-6 col-md-4">
            <div className="d-flex align-items-center gap-2">
              <Filter size={16} color="#9CA9B8" />
              <select
                value={filterMethod}
                onChange={(e) => setFilterMethod(e.target.value)}
                className="form-edupay-select"
              >
                <option value="ALL">All Payment Methods</option>
                <option value="UPI">UPI / QR</option>
                <option value="CARD">Debit / Credit Card</option>
                <option value="NET BANKING">Net Banking</option>
              </select>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="d-flex align-items-center gap-2">
              <ArrowUpDown size={16} color="#9CA9B8" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="form-edupay-select"
              >
                <option value="date-desc">Newest First</option>
                <option value="amount-desc">Amount: High to Low</option>
                <option value="amount-asc">Amount: Low to High</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="table-edupay-container">
        <div className="table-responsive">
          <table className="table-edupay">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Fee Head / Description</th>
                <th>Date & Time</th>
                <th>Amount Paid</th>
                <th>Payment Mode</th>
                <th>Bank Reference / UTR</th>
                <th>Status</th>
                <th className="text-end">Official E-Receipt</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-5" style={{ color: '#9CA9B8' }}>
                    <p className="mb-1">No transaction records match your filters.</p>
                    <span style={{ fontSize: '0.8rem' }}>Try clearing search or filter terms.</span>
                  </td>
                </tr>
              ) : (
                sorted.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#D8B75C' }}>
                      {p.id}
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#FFFDF8' }}>{p.feeType}</div>
                      <div style={{ fontSize: '0.74rem', color: '#9CA9B8' }}>{student.courseCode} Sem {student.semester}</div>
                    </td>
                    <td style={{ color: '#E2E8F0', fontSize: '0.86rem' }}>
                      {p.paymentDate}
                    </td>
                    <td style={{ fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#FFFDF8', fontSize: '1.05rem' }}>
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span className="badge-status badge-status-neutral" style={{ fontSize: '0.72rem' }}>
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: '#9CA9B8', fontFamily: 'var(--font-mono)' }}>
                      {p.referenceNo || 'EDUPAY/2026/SETTLE'}
                    </td>
                    <td>
                      <span className="badge-status badge-status-paid">
                        ✓ {p.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        onClick={() => setSelectedReceipt(p)}
                        className="btn-edupay-secondary py-1 px-3"
                        style={{ fontSize: '0.78rem', minHeight: '34px' }}
                      >
                        <FileText size={14} />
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

      {/* Summary Banner */}
      <div className="mt-4 p-3 rounded d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2" style={{ background: 'rgba(14, 43, 79, 0.4)', border: '1px solid rgba(200, 166, 70, 0.2)', fontSize: '0.86rem' }}>
        <div>
          Showing <strong>{sorted.length}</strong> of <strong>{studentPayments.length}</strong> transactions for {student.name}.
        </div>
        <div style={{ color: '#D8B75C', fontWeight: '700' }}>
          Total Cumulative Settled: ₹{student.paidAmount.toLocaleString('en-IN')}
        </div>
      </div>

      {/* Modal */}
      <ReceiptModal
        receipt={selectedReceipt}
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};
