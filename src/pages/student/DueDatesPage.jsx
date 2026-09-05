import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  CreditCard
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';

export const DueDatesPage = () => {
  const { currentUser } = useAuth();
  const { students } = useData();

  const student = students.find(s => s.id === (currentUser?.id || 'STU1001')) || students[0];

  const milestones = [
    {
      id: 'M1',
      title: 'First Installment / Minimum 50% Tuition Settlement',
      date: '10 Aug 2026',
      status: 'COMPLETED',
      amount: '₹40,000',
      description: 'Mandatory fee installment for semester class enrollment and lab allotment.',
      isPassed: true
    },
    {
      id: 'M2',
      title: 'Hostel & Facility Amenities Installment',
      date: '25 Aug 2026',
      status: 'COMPLETED',
      amount: '₹10,000',
      description: 'Campus accommodation and dining hall amenities clearance.',
      isPassed: true
    },
    {
      id: 'M3',
      title: 'Final Semester Balance & Examination Fee Milestone',
      date: '30 Sep 2026',
      status: student.pendingAmount === 0 ? 'CLEARED' : 'UPCOMING',
      amount: `₹${student.pendingAmount.toLocaleString('en-IN')}`,
      description: 'Final deadline for full semester clearance prior to End-Semester Examination Admit Card release.',
      isPassed: false,
      isNext: true
    },
    {
      id: 'M4',
      title: 'Late Registration Cut-off (With ₹100/day Surcharge)',
      date: '15 Oct 2026',
      status: 'FUTURE',
      amount: 'Balance + Penalty',
      description: 'Grace period cut-off. Failure to clear fees beyond this date triggers course hold.',
      isPassed: false
    }
  ];

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Fee Milestones & Due Dates Timeline"
        subtitle={`Academic payment calendar for Semester ${student.semester} (${student.courseCode})`}
        breadcrumbs={[
          { label: 'Student Portal', link: '/student/dashboard' },
          { label: 'Due Dates & Milestones' }
        ]}
        actions={
          student.pendingAmount > 0 && (
            <Link to="/student/payment" className="btn-edupay-primary">
              <CreditCard size={18} />
              <span>Settle Dues Now (₹{student.pendingAmount.toLocaleString('en-IN')})</span>
            </Link>
          )
        }
      />

      {/* Due Date Alert Banner */}
      {student.pendingAmount > 0 && (
        <div
          className="card-almond mb-5 p-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
          style={{ border: '2px solid var(--gold-primary)' }}
        >
          <div className="d-flex align-items-start gap-3">
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: '#0B2341',
                color: '#D8B75C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '44px'
              }}
            >
              <Clock size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#0B2341' }}>
                Next Financial Milestone
              </div>
              <h4 style={{ fontFamily: 'var(--font-serif)', color: '#0B2341', margin: '2px 0 4px 0', fontSize: '1.4rem' }}>
                Final Semester Dues: 30 September 2026
              </h4>
              <p style={{ color: '#4A5B6E', fontSize: '0.88rem', margin: 0 }}>
                You have <strong>₹{student.pendingAmount.toLocaleString('en-IN')}</strong> outstanding. Settle before 30 Sep 2026 to avoid late administrative surcharges.
              </p>
            </div>
          </div>

          <Link to="/student/payment" className="btn-edupay-primary py-2 px-4" style={{ whiteSpace: 'nowrap' }}>
            <span>Pay ₹{student.pendingAmount.toLocaleString('en-IN')}</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* Timeline Visual */}
      <div className="card-navy p-4 p-md-5">
        <h4 className="editorial-heading mb-4" style={{ fontSize: '1.4rem' }}>
          Semester Milestone Progression
        </h4>

        <div className="position-relative">
          {/* Vertical Track */}
          <div
            style={{
              position: 'absolute',
              top: '20px',
              bottom: '20px',
              left: '20px',
              width: '2px',
              background: 'rgba(200, 166, 70, 0.25)',
              zIndex: 1
            }}
          />

          <div className="d-flex flex-column gap-4">
            {milestones.map((m) => (
              <div key={m.id} className="d-flex align-items-start gap-4 position-relative" style={{ zIndex: 2 }}>
                {/* Milestone Node */}
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: m.status === 'COMPLETED' || m.status === 'CLEARED'
                      ? '#10B981'
                      : (m.isNext ? 'var(--gold-gradient)' : '#07182D'),
                    border: `2px solid ${m.isNext ? '#FFFDF8' : (m.status === 'COMPLETED' ? '#10B981' : 'rgba(200, 166, 70, 0.4)')}`,
                    color: m.status === 'COMPLETED' || m.status === 'CLEARED' ? '#FFF' : (m.isNext ? '#07182D' : '#9CA9B8'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: '42px',
                    boxShadow: m.isNext ? '0 0 20px rgba(200, 166, 70, 0.5)' : 'none'
                  }}
                >
                  {m.status === 'COMPLETED' || m.status === 'CLEARED' ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <Calendar size={18} />
                  )}
                </div>

                {/* Milestone Info Card */}
                <div
                  className="flex-fill p-3 p-md-4 rounded"
                  style={{
                    background: m.isNext ? 'rgba(200, 166, 70, 0.1)' : 'rgba(7, 24, 45, 0.6)',
                    border: `1px solid ${m.isNext ? 'var(--gold-primary)' : 'rgba(200, 166, 70, 0.15)'}`
                  }}
                >
                  <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-2">
                    <div>
                      <span className={`badge-status ${m.status === 'COMPLETED' || m.status === 'CLEARED' ? 'badge-status-paid' : (m.isNext ? 'badge-status-partial' : 'badge-status-neutral')}`} style={{ fontSize: '0.68rem', marginBottom: '4px' }}>
                        {m.status}
                      </span>
                      <h5 style={{ color: '#FFFDF8', fontWeight: '700', margin: '4px 0 0 0', fontSize: '1.05rem' }}>
                        {m.title}
                      </h5>
                    </div>

                    <div className="text-sm-end">
                      <div style={{ color: '#D8B75C', fontWeight: '700', fontSize: '1.1rem', fontFamily: 'var(--font-mono)' }}>
                        {m.amount}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#9CA9B8' }}>Due by {m.date}</div>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#CBD5E1', margin: 0, lineHeight: 1.5 }}>
                    {m.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
