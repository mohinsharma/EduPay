import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CreditCard,
  Receipt,
  Clock,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Award,
  ArrowRight,
  ShieldCheck,
  Building,
  Layers,
  PieChart as PieChartIcon
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { MetricCard } from '../../components/common/MetricCard';

export const AdminDashboard = () => {
  const { students, payments, scholarships, penalties, analytics } = useData();

  return (
    <div className="container-xl py-4 py-lg-5">
      {/* Editorial Hero */}
      <div className="mb-4 mb-lg-5 anim-fade-in-up">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span style={{ fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D8B75C' }}>
                University Bursar & Finance Governance
              </span>
              <span className="badge-status badge-gold" style={{ fontSize: '0.68rem' }}>
                DBMS LIVE LEDGER
              </span>
            </div>
            <h1 className="editorial-heading" style={{ fontSize: '2.8rem', letterSpacing: '-0.03em' }}>
              Financial <span className="editorial-gold">Overview.</span>
            </h1>
            <p style={{ color: '#9CA9B8', fontSize: '1.05rem', margin: 0 }}>
              Centralized institutional fee monitoring, collection analytics, and audit reconciliation.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <Link to="/admin/students" className="btn-edupay-secondary">
              <Users size={16} />
              <span>Manage Registry</span>
            </Link>
            <Link to="/admin/reports" className="btn-edupay-primary">
              <Layers size={16} />
              <span>Full DBMS Audit</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Top 4 Primary Financial Metrics (Section 16) */}
      <div className="row g-3 g-lg-4 mb-4">
        <div className="col-12 col-sm-6 col-lg-3 anim-fade-in-up stagger-1">
          <MetricCard
            title="Total Students"
            value={analytics.totalStudents}
            isCount={true}
            subtitle="Registered across CSE, ECE, ME"
            icon={<Users size={22} />}
            trend={`${analytics.totalStudents} Active Registrations`}
            trendType="up"
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3 anim-fade-in-up stagger-2">
          <MetricCard
            title="Total Fees Assigned"
            value={analytics.totalFeeAssigned}
            subtitle="Gross Institutional Billing"
            icon={<Receipt size={22} />}
            badge="Annual Cycle 2026-27"
            badgeColor="badge-gold"
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3 anim-fade-in-up stagger-3">
          <MetricCard
            title="Total Collected"
            value={analytics.totalCollected}
            subtitle={`${analytics.collectionRate}% Collection Rate`}
            icon={<CheckCircle2 size={22} />}
            trend={`₹${analytics.totalCollected.toLocaleString('en-IN')} Received`}
            trendType="up"
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3 anim-fade-in-up stagger-4">
          <MetricCard
            title="Total Pending"
            value={analytics.totalPending}
            subtitle="Net Receivables Outstanding"
            icon={<Clock size={22} />}
            trend={`${analytics.pendingStudents + analytics.partialPayments} Students have balance`}
            trendType="down"
          />
        </div>
      </div>

      {/* Secondary Status Counts Grid (Section 16) */}
      <div className="row g-3 mb-4 mb-lg-5">
        <div className="col-12 col-md-4 anim-fade-in-up stagger-1">
          <div className="card-navy p-3 d-flex align-items-center justify-content-between">
            <div>
              <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Fully Settled Students
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#34D399', fontFamily: 'var(--font-mono)' }}>
                {analytics.paidStudents} Students
              </div>
              <span className="badge-status badge-status-paid mt-1" style={{ fontSize: '0.65rem' }}>
                100% Cleared
              </span>
            </div>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34D399' }}>
              <CheckCircle2 size={22} />
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4 anim-fade-in-up stagger-2">
          <div className="card-navy p-3 d-flex align-items-center justify-content-between">
            <div>
              <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Partial Payments
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#FBBF24', fontFamily: 'var(--font-mono)' }}>
                {analytics.partialPayments} Students
              </div>
              <span className="badge-status badge-status-partial mt-1" style={{ fontSize: '0.65rem' }}>
                Active Installments
              </span>
            </div>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FBBF24' }}>
              <Clock size={22} />
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4 anim-fade-in-up stagger-3">
          <div className="card-navy p-3 d-flex align-items-center justify-content-between">
            <div>
              <div style={{ fontSize: '0.74rem', color: '#9CA9B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Zero Payment Pending
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#F87171', fontFamily: 'var(--font-mono)' }}>
                {analytics.pendingStudents} Student
              </div>
              <span className="badge-status badge-status-pending mt-1" style={{ fontSize: '0.65rem' }}>
                Action Required
              </span>
            </div>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F87171' }}>
              <AlertTriangle size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Department Breakdown & Payment Channel Metrics */}
      <div className="row g-4 mb-4 mb-lg-5">
        {/* Department Collection Table */}
        <div className="col-12 col-lg-7 anim-fade-in-up stagger-4">
          <div className="card-navy h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h4 className="editorial-heading mb-0" style={{ fontSize: '1.3rem' }}>
                  Departmental Fee Ledger Performance
                </h4>
                <div style={{ fontSize: '0.8rem', color: '#9CA9B8' }}>Collection reconciliation by engineering faculty</div>
              </div>
              <Link to="/admin/reports" className="btn-edupay-ghost py-1 px-2" style={{ fontSize: '0.78rem' }}>
                View Full Audit →
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table-edupay">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Students</th>
                    <th>Assigned</th>
                    <th>Collected</th>
                    <th>Pending</th>
                    <th>Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.courseStats.map((c) => {
                    const rate = c.assigned > 0 ? Math.round((c.collected / c.assigned) * 100) : 0;
                    return (
                      <tr key={c.code}>
                        <td style={{ fontWeight: '700', color: '#FFFDF8' }}>
                          <div>{c.name}</div>
                          <span style={{ fontSize: '0.72rem', color: '#D8B75C' }}>Code: {c.code}</span>
                        </td>
                        <td>{c.students}</td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>₹{c.assigned.toLocaleString('en-IN')}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', color: '#34D399', fontWeight: '700' }}>₹{c.collected.toLocaleString('en-IN')}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', color: '#FBBF24' }}>₹{c.pending.toLocaleString('en-IN')}</td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <div style={{ width: '50px', height: '6px', background: 'rgba(200, 166, 70, 0.2)', borderRadius: '3px', overflow: 'hidden' }}>
                              <div style={{ width: `${rate}%`, height: '100%', background: '#C8A646' }} />
                            </div>
                            <span style={{ fontSize: '0.78rem', fontWeight: '600' }}>{rate}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Payment Channels & Adjustments */}
        <div className="col-12 col-lg-5 anim-fade-in-up stagger-5">
          <div className="card-navy h-100 d-flex flex-column justify-content-between">
            <div>
              <h4 className="editorial-heading mb-3" style={{ fontSize: '1.3rem' }}>
                Payment Channel Distribution
              </h4>

              <div className="d-flex flex-column gap-3 mb-4">
                <div className="p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)', border: '1px solid rgba(200, 166, 70, 0.15)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '600', color: '#FFFDF8' }}>UPI / Instant QR Gateway</span>
                    <strong style={{ color: '#D8B75C', fontFamily: 'var(--font-mono)' }}>
                      ₹{(analytics.methodStats.amounts.UPI || 0).toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#9CA9B8' }}>
                    {analytics.methodStats.counts.UPI || 0} Transactions settled
                  </div>
                </div>

                <div className="p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)', border: '1px solid rgba(200, 166, 70, 0.15)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '600', color: '#FFFDF8' }}>Debit & Credit Cards</span>
                    <strong style={{ color: '#D8B75C', fontFamily: 'var(--font-mono)' }}>
                      ₹{(analytics.methodStats.amounts.CARD || 0).toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#9CA9B8' }}>
                    {analytics.methodStats.counts.CARD || 0} Transactions settled
                  </div>
                </div>

                <div className="p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)', border: '1px solid rgba(200, 166, 70, 0.15)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '600', color: '#FFFDF8' }}>Net Banking Direct Settlement</span>
                    <strong style={{ color: '#D8B75C', fontFamily: 'var(--font-mono)' }}>
                      ₹{(analytics.methodStats.amounts['NET BANKING'] || 0).toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#9CA9B8' }}>
                    {analytics.methodStats.counts['NET BANKING'] || 0} Transactions settled
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 rounded" style={{ background: 'rgba(200, 166, 70, 0.1)', border: '1px solid rgba(200, 166, 70, 0.3)' }}>
              <div className="d-flex justify-content-between align-items-center">
                <span style={{ fontSize: '0.84rem', color: '#D8B75C', fontWeight: '700' }}>Active Scholarship Grants Adjusted:</span>
                <span style={{ fontWeight: '800', color: '#34D399', fontFamily: 'var(--font-mono)' }}>₹{analytics.totalScholarships.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Outstanding Students Alert Table */}
      <div className="card-navy">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h4 className="editorial-heading mb-0" style={{ fontSize: '1.3rem' }}>
              Students Requiring Financial Follow-up
            </h4>
            <div style={{ fontSize: '0.8rem', color: '#9CA9B8' }}>List of students with pending fee installments</div>
          </div>

          <Link to="/admin/students" className="btn-edupay-secondary py-1 px-3" style={{ fontSize: '0.82rem' }}>
            <span>Manage All Students</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="table-responsive">
          <table className="table-edupay">
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll No</th>
                <th>Course & Sem</th>
                <th>Total Assigned</th>
                <th>Paid</th>
                <th>Pending Balance</th>
                <th>Status</th>
                <th>Next Due</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.filter(s => s.pendingAmount > 0).map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <img src={s.avatar} alt={s.name} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                      <strong style={{ color: '#FFFDF8' }}>{s.name}</strong>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: '#D8B75C' }}>{s.rollNo}</td>
                  <td>{s.courseCode} Sem {s.semester}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>₹{s.totalFee.toLocaleString('en-IN')}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: '#34D399' }}>₹{s.paidAmount.toLocaleString('en-IN')}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: '#FBBF24', fontWeight: '700' }}>₹{s.pendingAmount.toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge-status ${s.feeStatus === 'PARTIAL' ? 'badge-status-partial' : 'badge-status-pending'}`}>
                      {s.feeStatus}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.84rem', color: '#9CA9B8' }}>{s.nextDueDate}</td>
                  <td className="text-end">
                    <Link to="/admin/students" className="btn-edupay-ghost py-1 px-2" style={{ fontSize: '0.78rem' }}>
                      Review Ledger →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
