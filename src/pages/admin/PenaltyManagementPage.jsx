import React, { useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  ShieldAlert,
  RotateCcw
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { useToast } from '../../context/ToastContext';

export const PenaltyManagementPage = () => {
  const { penalties, students, applyPenalty, waivePenalty } = useData();
  const { addToast } = useToast();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [amount, setAmount] = useState('1000');
  const [reason, setReason] = useState('Late Semester Registration Surcharge');
  const [daysLate, setDaysLate] = useState('10');

  const totalActivePenalties = penalties
    .filter(p => p.status === 'ACTIVE')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    await applyPenalty({
      student,
      amount: Number(amount),
      reason,
      daysLate: Number(daysLate)
    });

    setIsApplyModalOpen(false);
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Late Surcharges & Penalty Governance"
        subtitle="Manage delayed milestone penalties, administrative surcharges, and fee waiver exceptions"
        breadcrumbs={[
          { label: 'Admin Portal', link: '/admin/dashboard' },
          { label: 'Penalties' }
        ]}
        actions={
          <button onClick={() => setIsApplyModalOpen(true)} className="btn-edupay-primary">
            <Plus size={16} />
            <span>Levy Late Surcharge</span>
          </button>
        }
      />

      {/* Highlights */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6 col-lg-4">
          <div className="card-navy p-3">
            <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase' }}>Active Penalties Outstanding</div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#F87171', fontFamily: 'var(--font-mono)' }}>
              ₹{totalActivePenalties.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>Applied automatically or administratively</div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-4">
          <div className="card-navy p-3">
            <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase' }}>Late Surcharge Policy</div>
            <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#D8B75C' }}>
              ₹100 / Late Day
            </div>
            <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>Capped at maximum ₹3,000 per semester</div>
          </div>
        </div>
      </div>

      {/* Penalties Table */}
      <div className="table-edupay-container">
        <div className="table-responsive">
          <table className="table-edupay">
            <thead>
              <tr>
                <th>Penalty ID</th>
                <th>Student</th>
                <th>Roll No</th>
                <th>Days Late</th>
                <th>Surcharge Amount</th>
                <th>Reason / Head</th>
                <th>Date Levied</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {penalties.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-5" style={{ color: '#9CA9B8' }}>
                    No penalty records found.
                  </td>
                </tr>
              ) : (
                penalties.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#D8B75C' }}>
                      {p.id}
                    </td>
                    <td style={{ fontWeight: '600', color: '#FFFDF8' }}>
                      {p.studentName}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: '#9CA9B8' }}>
                      {p.rollNo}
                    </td>
                    <td>
                      <span className="badge-status badge-gold" style={{ fontSize: '0.7rem' }}>
                        {p.daysLate} Days
                      </span>
                    </td>
                    <td style={{ fontWeight: '800', fontFamily: 'var(--font-mono)', color: p.status === 'ACTIVE' ? '#F87171' : '#9CA9B8', fontSize: '1.05rem' }}>
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>
                    <td style={{ fontSize: '0.84rem', color: '#E2E8F0', maxWidth: '250px' }}>
                      {p.reason}
                    </td>
                    <td style={{ fontSize: '0.84rem', color: '#9CA9B8' }}>
                      {p.appliedDate}
                    </td>
                    <td>
                      <span className={`badge-status ${p.status === 'ACTIVE' ? 'badge-status-pending' : 'badge-status-neutral'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="text-end">
                      {p.status === 'ACTIVE' ? (
                        <button
                          onClick={() => waivePenalty(p.id)}
                          className="btn-edupay-secondary py-1 px-2"
                          style={{ fontSize: '0.76rem', minHeight: '32px' }}
                          title="Waive penalty and deduct from student balance"
                        >
                          <RotateCcw size={13} /> Waive Fine
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.76rem', color: '#9CA9B8' }}>✓ Surcharge Waived</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Penalty Modal */}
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
            style={{ maxWidth: '540px', width: '100%', border: '1.5px solid var(--gold-primary)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <div className="d-flex align-items-center gap-2">
                <AlertTriangle size={20} color="#F87171" />
                <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, color: '#FFFDF8', fontSize: '1.35rem' }}>
                  Levy Late Surcharge on Student
                </h4>
              </div>
              <button onClick={() => setIsApplyModalOpen(false)} className="btn-icon-gold" style={{ width: '32px', height: '32px', minWidth: '32px' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="d-flex flex-column gap-3">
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

              <div className="row g-2">
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Penalty Amount (₹)</label>
                    <input
                      type="number"
                      min={100}
                      max={10000}
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="form-edupay-input"
                      required
                    />
                  </div>
                </div>
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Days Delayed</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={daysLate}
                      onChange={e => setDaysLate(e.target.value)}
                      className="form-edupay-input"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-edupay-group">
                <label className="form-edupay-label">Surcharge Reason & Justification</label>
                <input
                  type="text"
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="e.g. Late Semester Registration past cut-off"
                  className="form-edupay-input"
                  required
                />
              </div>

              <div className="d-flex justify-content-end gap-2 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                <button type="button" onClick={() => setIsApplyModalOpen(false)} className="btn-edupay-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-edupay-danger">
                  Levy Penalty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
