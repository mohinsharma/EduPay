import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  FileText,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { useToast } from '../../context/ToastContext';

export const ScholarshipsPage = () => {
  const { currentUser } = useAuth();
  const { students, scholarships, applyScholarship } = useData();
  const { addToast } = useToast();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [scholarshipName, setScholarshipName] = useState('Merit Excellence Award 2026');
  const [category, setCategory] = useState('Academic Merit (GPA > 9.0)');
  const [amount, setAmount] = useState('10000');
  const [remarks, setRemarks] = useState('');

  const student = students.find(s => s.id === (currentUser?.id || 'STU1001')) || students[0];
  const studentScholarships = scholarships.filter(s => s.studentId === student.id || s.rollNo === student.rollNo);

  const handleApply = async (e) => {
    e.preventDefault();
    await applyScholarship({
      student,
      scholarshipName,
      category,
      amount: Number(amount),
      remarks
    });
    setIsApplyModalOpen(false);
    setRemarks('');
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Scholarships & Financial Aid"
        subtitle={`Merit fellowships, institutional grants, and tuition waivers for ${student.name}`}
        breadcrumbs={[
          { label: 'Student Portal', link: '/student/dashboard' },
          { label: 'Scholarships & Grants' }
        ]}
        actions={
          <button onClick={() => setIsApplyModalOpen(true)} className="btn-edupay-primary">
            <Plus size={16} />
            <span>Apply for Aid / Grant</span>
          </button>
        }
      />

      {/* Active Scholarship Summary Card */}
      <div className="card-navy mb-5 p-4 p-md-5">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-md-8">
            <div className="d-flex align-items-center gap-2 mb-2">
              <Award size={22} color="#D8B75C" />
              <span style={{ fontSize: '0.78rem', fontWeight: '800', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D8B75C' }}>
                Active Institutional Benefit
              </span>
            </div>

            <h3 className="editorial-heading mb-2" style={{ fontSize: '1.8rem' }}>
              {student.scholarshipName || 'No Active Scholarship Assigned'}
            </h3>

            <p style={{ color: '#9CA9B8', fontSize: '0.92rem', margin: 0, lineHeight: 1.5 }}>
              {student.scholarshipAmount > 0
                ? `An institutional fee concession of ₹${Number(student.scholarshipAmount).toLocaleString('en-IN')} has been directly credited and adjusted against your gross semester tuition fees.`
                : 'You have not received any automatic merit scholarship this academic cycle. You can apply for special university financial aid below.'}
            </p>
          </div>

          <div className="col-12 col-md-4 text-md-end">
            <div className="p-3 rounded d-inline-block" style={{ background: 'rgba(7, 24, 45, 0.7)', border: '1px solid rgba(200, 166, 70, 0.3)', minWidth: '220px' }}>
              <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase' }}>Tuition Waiver Total</div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: '#34D399', fontFamily: 'var(--font-mono)' }}>
                ₹{Number(student.scholarshipAmount || 0).toLocaleString('en-IN')}
              </div>
              <span className={`badge-status ${student.scholarshipStatus === 'APPROVED' ? 'badge-status-approved' : 'badge-status-neutral'}`} style={{ fontSize: '0.68rem', marginTop: '4px' }}>
                {student.scholarshipStatus || 'NONE'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Applications & History Table */}
      <div className="mb-4">
        <h4 className="editorial-heading mb-3" style={{ fontSize: '1.4rem' }}>
          Scholarship Applications & Grants Record
        </h4>

        <div className="table-edupay-container">
          <div className="table-responsive">
            <table className="table-edupay">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Grant Scheme Name</th>
                  <th>Category</th>
                  <th>Award Amount</th>
                  <th>Submission Date</th>
                  <th>Decision Date</th>
                  <th>Review Status</th>
                </tr>
              </thead>
              <tbody>
                {studentScholarships.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4" style={{ color: '#9CA9B8' }}>
                      No scholarship applications found.
                    </td>
                  </tr>
                ) : (
                  studentScholarships.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#D8B75C' }}>
                        {s.id}
                      </td>
                      <td style={{ fontWeight: '600', color: '#FFFDF8' }}>
                        {s.scholarshipName}
                      </td>
                      <td style={{ color: '#9CA9B8', fontSize: '0.84rem' }}>
                        {s.category}
                      </td>
                      <td style={{ fontWeight: '700', color: '#34D399', fontFamily: 'var(--font-mono)', fontSize: '1rem' }}>
                        ₹{s.amount.toLocaleString('en-IN')}
                      </td>
                      <td style={{ fontSize: '0.84rem', color: '#E2E8F0' }}>
                        {s.appliedDate}
                      </td>
                      <td style={{ fontSize: '0.84rem', color: '#E2E8F0' }}>
                        {s.approvedDate || 'Under Evaluation'}
                      </td>
                      <td>
                        <span className={`badge-status ${s.status === 'APPROVED' ? 'badge-status-approved' : (s.status === 'REJECTED' ? 'badge-status-rejected' : 'badge-status-partial')}`}>
                          {s.status === 'APPROVED' ? '✓ APPROVED' : s.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Application Modal */}
      {isApplyModalOpen && (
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
          onClick={() => setIsApplyModalOpen(false)}
        >
          <div
            className="card-navy anim-scale-in"
            style={{ maxWidth: '520px', width: '100%', border: '1.5px solid var(--gold-primary)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <div className="d-flex align-items-center gap-2">
                <Award size={20} color="#D8B75C" />
                <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, color: '#FFFDF8', fontSize: '1.3rem' }}>
                  Apply for Institutional Grant
                </h4>
              </div>
              <button onClick={() => setIsApplyModalOpen(false)} className="btn-icon-gold" style={{ width: '32px', height: '32px', minWidth: '32px' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleApply} className="d-flex flex-column gap-3">
              <div className="form-edupay-group">
                <label className="form-edupay-label">Scholarship Scheme</label>
                <select
                  value={scholarshipName}
                  onChange={e => setScholarshipName(e.target.value)}
                  className="form-edupay-select"
                  required
                >
                  <option value="Merit Excellence Award 2026">Merit Excellence Award (Top 5% Departmental)</option>
                  <option value="Need-based Financial Assistance">Need-based Financial Assistance (EWS)</option>
                  <option value="National Sports Quota Grant">National Sports & Athletics Distinction</option>
                  <option value="Women in STEM Innovation Grant">Women in STEM Innovation Grant</option>
                  <option value="Dean's Academic Honor Fellowship">Dean's Academic Honor Fellowship</option>
                </select>
              </div>

              <div className="form-edupay-group">
                <label className="form-edupay-label">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="form-edupay-input"
                  required
                />
              </div>

              <div className="form-edupay-group">
                <label className="form-edupay-label">Requested Tuition Concession (₹)</label>
                <input
                  type="number"
                  min={1000}
                  max={50000}
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="form-edupay-input"
                  required
                />
              </div>

              <div className="form-edupay-group">
                <label className="form-edupay-label">Remarks / Statement of Purpose</label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  className="form-edupay-input"
                  placeholder="Provide supporting achievements or SGPA details..."
                  required
                />
              </div>

              <div className="d-flex justify-content-end gap-2 pt-2 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                <button type="button" onClick={() => setIsApplyModalOpen(false)} className="btn-edupay-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-edupay-primary">
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
