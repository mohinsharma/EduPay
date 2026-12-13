import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Filter,
  Users,
  ShieldCheck,
  Check,
  X
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { useToast } from '../../context/ToastContext';

export const ScholarshipManagementPage = () => {
  const { scholarships, students, updateScholarshipStatus, applyScholarship } = useData();
  const { addToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [scholarshipName, setScholarshipName] = useState('Dean\'s Academic Honor Fellowship');
  const [category, setCategory] = useState('Merit Distinction');
  const [amount, setAmount] = useState('15000');
  const [remarks, setRemarks] = useState('');

  const filtered = scholarships.filter(s => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q ||
      String(s.studentName || '').toLowerCase().includes(q) ||
      String(s.rollNo || '').toLowerCase().includes(q) ||
      String(s.scholarshipName || '').toLowerCase().includes(q) ||
      String(s.id || '').toLowerCase().includes(q);

    const matchesStatus = filterStatus === 'ALL' || String(s.status || '').toUpperCase() === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const totalApprovedScholarships = scholarships
    .filter(s => String(s.status || '').toUpperCase() === 'APPROVED')
    .reduce((sum, s) => sum + Number(s.approvedAmount ?? s.amount ?? 0), 0);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    await applyScholarship({
      student,
      scholarshipName,
      category,
      amount: Number(amount),
      remarks: remarks || 'Direct administrative grant allocation.'
    });

    setIsAssignModalOpen(false);
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Scholarship & Tuition Grant Administration"
        subtitle="Review, approve, and assign merit awards and financial aid adjustments"
        breadcrumbs={[
          { label: 'Admin Portal', link: '/admin/dashboard' },
          { label: 'Scholarships' }
        ]}
        actions={
          <button onClick={() => setIsAssignModalOpen(true)} className="btn-edupay-primary">
            <Plus size={16} />
            <span>Assign Direct Grant</span>
          </button>
        }
      />

      {/* Top Highlights Banner */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card-navy p-3">
            <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase' }}>Total Grants Approved</div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#34D399', fontFamily: 'var(--font-mono)' }}>
              ₹{totalApprovedScholarships.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>Directly deducted from student payable balance</div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card-navy p-3">
            <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase' }}>Active Beneficiaries</div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#D8B75C', fontFamily: 'var(--font-mono)' }}>
              {scholarships.filter(s => s.status === 'APPROVED').length} Students
            </div>
            <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>Merit, Sports & Need-based aid</div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card-navy p-3">
            <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase' }}>Pending Review</div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#FBBF24', fontFamily: 'var(--font-mono)' }}>
              {scholarships.filter(s => s.status === 'PENDING').length} Application
            </div>
            <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>Awaiting Bursar verification</div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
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
                placeholder="Search scholarship by student name, roll no, scheme..."
                className="form-edupay-input ps-5"
              />
            </div>
          </div>

          <div className="col-12 col-md-6">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-edupay-select"
            >
              <option value="ALL">All Application Statuses</option>
              <option value="APPROVED">Approved & Credited</option>
              <option value="PENDING">Pending Administrative Review</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Scholarships Table */}
      <div className="table-edupay-container">
        <div className="table-responsive">
          <table className="table-edupay">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Roll No</th>
                <th>Grant Scheme</th>
                <th>Category</th>
                <th>Amount (₹)</th>
                <th>Status</th>
                <th>Remarks</th>
                <th className="text-end">Administrative Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-5" style={{ color: '#9CA9B8' }}>
                    No scholarship records found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#D8B75C' }}>
                      {s.id}
                    </td>
                    <td style={{ fontWeight: '600', color: '#FFFDF8' }}>
                      {s.studentName}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: '#9CA9B8' }}>
                      {s.rollNo}
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#FFFDF8' }}>{s.scholarshipName}</div>
                      <div style={{ fontSize: '0.74rem', color: '#9CA9B8' }}>Applied: {s.appliedDate}</div>
                    </td>
                    <td style={{ fontSize: '0.84rem', color: '#E2E8F0' }}>
                      {s.category}
                    </td>
                    <td style={{ fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#34D399', fontSize: '1.05rem' }}>
                      ₹{s.amount.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span className={`badge-status ${s.status === 'APPROVED' ? 'badge-status-approved' : (s.status === 'REJECTED' ? 'badge-status-rejected' : 'badge-status-partial')}`}>
                        {s.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: '#9CA9B8', maxWidth: '200px' }}>
                      {s.remarks}
                    </td>
                    <td className="text-end">
                      {s.status === 'PENDING' ? (
                        <div className="d-flex align-items-center justify-content-end gap-1">
                          <button
                            onClick={() => updateScholarshipStatus(s.id, 'APPROVED')}
                            className="btn-edupay-primary py-1 px-2"
                            style={{ fontSize: '0.74rem', minHeight: '32px' }}
                            title="Approve and apply fee discount"
                          >
                            <Check size={14} /> Approve
                          </button>
                          <button
                            onClick={() => updateScholarshipStatus(s.id, 'REJECTED')}
                            className="btn-edupay-danger py-1 px-2"
                            style={{ fontSize: '0.74rem', minHeight: '32px' }}
                            title="Reject application"
                          >
                            <X size={14} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.76rem', color: s.status === 'APPROVED' ? '#34D399' : '#F87171' }}>
                          {s.status === 'APPROVED' ? '✓ Ledger Adjusted' : '✕ Application Closed'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Grant Modal */}
      {isAssignModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(4, 15, 30, 0.85)',
            backdropFilter: 'blur(10px)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
          onClick={() => setIsAssignModalOpen(false)}
        >
          <div
            className="card-navy anim-scale-in"
            style={{ maxWidth: '540px', width: '100%', border: '1.5px solid var(--gold-primary)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <div className="d-flex align-items-center gap-2">
                <Award size={20} color="#D8B75C" />
                <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, color: '#FFFDF8', fontSize: '1.35rem' }}>
                  Assign Institutional Grant to Student
                </h4>
              </div>
              <button onClick={() => setIsAssignModalOpen(false)} className="btn-icon-gold" style={{ width: '32px', height: '32px', minWidth: '32px' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="d-flex flex-column gap-3">
              <div className="form-edupay-group">
                <label className="form-edupay-label">Target Student</label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="form-edupay-select"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.rollNo} • {s.courseCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-edupay-group">
                <label className="form-edupay-label">Scholarship Scheme Name</label>
                <input
                  type="text"
                  value={scholarshipName}
                  onChange={e => setScholarshipName(e.target.value)}
                  className="form-edupay-input"
                  required
                />
              </div>

              <div className="form-edupay-group">
                <label className="form-edupay-label">Award Concession Amount (₹)</label>
                <input
                  type="number"
                  min={1000}
                  max={100000}
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="form-edupay-input"
                  required
                />
              </div>

              <div className="form-edupay-group">
                <label className="form-edupay-label">Administrative Remarks</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  placeholder="e.g. Dean special commendation"
                  className="form-edupay-input"
                />
              </div>

              <div className="d-flex justify-content-end gap-2 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                <button type="button" onClick={() => setIsAssignModalOpen(false)} className="btn-edupay-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-edupay-primary">
                  Assign Grant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
