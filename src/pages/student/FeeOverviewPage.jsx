import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  CreditCard,
  Download,
  Info,
  CheckCircle2,
  AlertTriangle,
  Building,
  BookOpen,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { FeeBreakdownCard } from '../../components/student/FeeBreakdownCard';

export const FeeOverviewPage = () => {
  const { currentUser } = useAuth();
  const { students, feeStructures } = useData();

  const student = students.find(s => s.id === (currentUser?.id || 'STU1001')) || students[0];

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Fee Overview & Ledger Structure"
        subtitle={`Official fee schedule for ${student.course} • Semester ${student.semester} (${student.rollNo})`}
        breadcrumbs={[
          { label: 'Student Portal', link: '/student/dashboard' },
          { label: 'Fees Overview' }
        ]}
        actions={
          student.pendingAmount > 0 && (
            <Link to="/student/payment" className="btn-edupay-primary">
              <CreditCard size={18} />
              <span>Proceed to Pay (₹{student.pendingAmount.toLocaleString('en-IN')})</span>
            </Link>
          )
        }
      />

      {/* Main Fee Breakdown Card */}
      <div className="mb-5">
        <FeeBreakdownCard student={student} />
      </div>

      {/* Deep Dive Breakdown Columns */}
      <div className="row g-4 mb-5">
        <div className="col-12 col-lg-7">
          <div className="card-navy h-100">
            <h4 className="editorial-heading mb-3" style={{ fontSize: '1.35rem' }}>
              Academic Fee Head Governance
            </h4>
            <div className="d-flex flex-column gap-3">
              <div className="p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)', border: '1px solid rgba(200, 166, 70, 0.15)' }}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <div className="d-flex align-items-center gap-2">
                    <BookOpen size={18} color="#D8B75C" />
                    <strong style={{ color: '#FFFDF8' }}>Tuition & Instructional Component (₹{Number(student.tuition).toLocaleString('en-IN')})</strong>
                  </div>
                  <span className="badge-status badge-gold">MANDATORY</span>
                </div>
                <p style={{ fontSize: '0.84rem', color: '#9CA9B8', margin: 0 }}>
                  Covers faculty instruction, accredited laboratory coursework, cloud computing allocations, and curriculum delivery for Semester {student.semester}.
                </p>
              </div>

              <div className="p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)', border: '1px solid rgba(200, 166, 70, 0.15)' }}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <div className="d-flex align-items-center gap-2">
                    <Building size={18} color="#D8B75C" />
                    <strong style={{ color: '#FFFDF8' }}>Hostel & Campus Facility Head (₹{Number(student.hostel).toLocaleString('en-IN')})</strong>
                  </div>
                  <span className="badge-status badge-status-neutral">FACILITY</span>
                </div>
                <p style={{ fontSize: '0.84rem', color: '#9CA9B8', margin: 0 }}>
                  Hostel room accommodation, 24x7 high-speed fiber internet, campus electricity, dining utility overheads, and security infrastructure.
                </p>
              </div>

              <div className="p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)', border: '1px solid rgba(200, 166, 70, 0.15)' }}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <div className="d-flex align-items-center gap-2">
                    <Calendar size={18} color="#D8B75C" />
                    <strong style={{ color: '#FFFDF8' }}>Examination & Digital Assessment (₹{Number(student.exam).toLocaleString('en-IN')})</strong>
                  </div>
                  <span className="badge-status badge-gold">MANDATORY</span>
                </div>
                <p style={{ fontSize: '0.84rem', color: '#9CA9B8', margin: 0 }}>
                  Mid-term evaluation, final end-semester proctored exams, transcript generation, and national database grade publishing.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Info Box */}
        <div className="col-12 col-lg-5">
          <div className="card-almond h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Info size={20} color="#151515" />
                <h5 style={{ fontFamily: 'var(--font-serif)', color: '#151515', fontWeight: '700', margin: 0, fontSize: '1.25rem' }}>
                  Important Payment Terms
                </h5>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#2C3E50', lineHeight: 1.5 }}>
                University Finance allows flexible installment payments for all registered students. To maintain continuous semester registration:
              </p>
              <ul style={{ fontSize: '0.86rem', color: '#2C3E50', paddingLeft: '1.2rem' }} className="d-flex flex-column gap-2 mb-4">
                <li>Minimum 50% fee settlement is required before mid-term examinations.</li>
                <li>Scholarship adjustments are applied automatically after administrative approval.</li>
                <li>Late payments beyond the 30 SEP milestone attract standard late surcharge of ₹100/day.</li>
              </ul>
            </div>

            <div className="p-3 rounded" style={{ background: '#FFF8EE', border: '1px solid rgba(200, 166, 70, 0.4)' }}>
              <div style={{ fontSize: '0.8rem', color: '#6B7C93' }}>Bursar Contact Desk</div>
              <div style={{ fontWeight: '700', color: '#151515' }}>bursar@edupay.edu | Ext: 4192</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
