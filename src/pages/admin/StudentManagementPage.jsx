import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit2,
  Eye,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  Award,
  Layers,
  Power
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { useToast } from '../../context/ToastContext';

export const StudentManagementPage = () => {
  const { students, addStudent, updateStudent, toggleStudentStatus, deleteStudent, feeStructures } = useData();
  const { addToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCourse, setFilterCourse] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedStudentForView, setSelectedStudentForView] = useState(null);
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState(null);

  // New Student Form state
  const [newStudent, setNewStudent] = useState({
    name: '',
    rollNo: '',
    email: '',
    phone: '+91 ',
    course: 'Computer Science & Engineering',
    courseCode: 'CSE',
    semester: 6,
    section: 'A',
    gender: 'Male',
    tuition: 55000,
    exam: 5000,
    library: 2000,
    hostel: 30000,
    other: 3000,
    scholarshipAmount: 0,
    penaltyAmount: 0,
    paidAmount: 0,
    nextDueDate: '2026-10-30',
    address: 'Campus Hostel Block C, Bengaluru'
  });

  // Filtered List
  const filteredStudents = students.filter(s => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      String(s.name || '').toLowerCase().includes(q) ||
      String(s.rollNo || '').toLowerCase().includes(q) ||
      String(s.email || '').toLowerCase().includes(q) ||
      String(s.id || '').toLowerCase().includes(q);

    const status = s.feeStatus || s.paymentStatus || (Number(s.pendingAmount || 0) <= 0 ? 'PAID' : Number(s.paidAmount || 0) > 0 ? 'PARTIAL' : 'PENDING');
    const matchesCourse = filterCourse === 'ALL' || s.courseCode === filterCourse;
    const matchesStatus = filterStatus === 'ALL' || status === filterStatus;

    return matchesSearch && matchesCourse && matchesStatus;
  });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.rollNo || !newStudent.email) {
      addToast('Please fill in all mandatory fields.', 'error');
      return;
    }
    await addStudent(newStudent);
    setIsAddModalOpen(false);
    setNewStudent({
      name: '',
      rollNo: '',
      email: '',
      phone: '+91 ',
      course: 'Computer Science & Engineering',
      courseCode: 'CSE',
      semester: 6,
      section: 'A',
      gender: 'Male',
      tuition: 55000,
      exam: 5000,
      library: 2000,
      hostel: 30000,
      other: 3000,
      scholarshipAmount: 0,
      penaltyAmount: 0,
      paidAmount: 0,
      nextDueDate: '2026-10-30',
      address: 'Campus Hostel Block C, Bengaluru'
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    await updateStudent(selectedStudentForEdit.id, selectedStudentForEdit);
    setSelectedStudentForEdit(null);
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Student Registry & Enrollment Management"
        subtitle="Manage student profiles, academic courses, fee ledgers, and enrollment statuses"
        breadcrumbs={[
          { label: 'Admin Portal', link: '/admin/dashboard' },
          { label: 'Student Management' }
        ]}
        actions={
          <button onClick={() => setIsAddModalOpen(true)} className="btn-edupay-primary">
            <Plus size={16} />
            <span>Enroll New Student</span>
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
                placeholder="Search student by name, roll no, or ID..."
                className="form-edupay-input ps-5"
              />
            </div>
          </div>

          <div className="col-6 col-md-4">
            <div className="d-flex align-items-center gap-2">
              <Filter size={16} color="#9CA9B8" />
              <select
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
                className="form-edupay-select"
              >
                <option value="ALL">All Departments</option>
                <option value="CSE">Computer Science (CSE)</option>
                <option value="ECE">Electronics (ECE)</option>
                <option value="ME">Mechanical (ME)</option>
                <option value="IT">Information Tech (IT)</option>
                <option value="CE">Civil Engineering (CE)</option>
              </select>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-edupay-select"
            >
              <option value="ALL">All Fee Statuses</option>
              <option value="PAID">Fully Settled (PAID)</option>
              <option value="PARTIAL">Partially Paid (PARTIAL)</option>
              <option value="PENDING">Zero Payment (PENDING)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Student Registry Table */}
      <div className="table-edupay-container">
        <div className="table-responsive">
          <table className="table-edupay">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Roll No</th>
                <th>Student Name & Contact</th>
                <th>Course & Sem</th>
                <th>Fee Payable</th>
                <th>Paid</th>
                <th>Pending</th>
                <th>Fee Status</th>
                <th>Active</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-5" style={{ color: '#9CA9B8' }}>
                    No students match the criteria.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const payable = Number(s.payableAmount ?? s.totalFee ?? 0);
                  const paid = Number(s.paidAmount ?? 0);
                  const pending = Number(s.pendingAmount ?? Math.max(0, payable - paid));
                  const status = s.feeStatus || s.paymentStatus || (pending <= 0 ? 'PAID' : paid > 0 ? 'PARTIAL' : 'PENDING');
                  const isActive = s.isActive !== undefined ? s.isActive : (s.status || 'Active') === 'Active';
                  return (
                  <tr key={s.id} style={{ opacity: isActive ? 1 : 0.6 }}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#9CA9B8' }}>
                      {s.id}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#D8B75C' }}>
                      {s.rollNo}
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img src={s.avatar} alt={s.name} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div>
                          <div style={{ fontWeight: '600', color: '#FFFDF8' }}>{s.name}</div>
                          <div style={{ fontSize: '0.74rem', color: '#9CA9B8' }}>{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '500' }}>{s.courseCode}</div>
                      <div style={{ fontSize: '0.74rem', color: '#9CA9B8' }}>Sem {s.semester} (Sec {s.section || 'A'})</div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '600' }}>
                      ₹{payable.toLocaleString('en-IN')}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: '#34D399', fontWeight: '700' }}>
                      ₹{paid.toLocaleString('en-IN')}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: pending > 0 ? '#FBBF24' : '#34D399', fontWeight: '700' }}>
                      ₹{pending.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span className={`badge-status ${status === 'PAID' ? 'badge-status-paid' : (status === 'PARTIAL' ? 'badge-status-partial' : 'badge-status-pending')}`}>
                        {status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => toggleStudentStatus(s.id)}
                        className={`badge-status ${isActive ? 'badge-status-paid' : 'badge-status-neutral'}`}
                        style={{ border: 'none', cursor: 'pointer', fontSize: '0.68rem' }}
                        title="Click to toggle active enrollment status"
                      >
                        {isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="text-end">
                      <div className="d-flex align-items-center justify-content-end gap-1">
                        <button
                          onClick={() => setSelectedStudentForView(s)}
                          className="btn-icon-gold"
                          style={{ width: '32px', height: '32px', minWidth: '32px' }}
                          title="View Complete Profile & Ledger"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => setSelectedStudentForEdit(s)}
                          className="btn-icon-gold"
                          style={{ width: '32px', height: '32px', minWidth: '32px' }}
                          title="Edit Student Information"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to archive student ${s.name}?`)) {
                              deleteStudent(s.id);
                            }
                          }}
                          className="btn-icon-gold text-danger"
                          style={{ width: '32px', height: '32px', minWidth: '32px' }}
                          title="Archive Student Record"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {isAddModalOpen && (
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
            padding: '1rem',
            overflowY: 'auto'
          }}
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="card-navy anim-scale-in"
            style={{ maxWidth: '640px', width: '100%', border: '1.5px solid var(--gold-primary)', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <div className="d-flex align-items-center gap-2">
                <Users size={20} color="#D8B75C" />
                <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, color: '#FFFDF8', fontSize: '1.35rem' }}>
                  Enroll New Student in DBMS
                </h4>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="btn-icon-gold" style={{ width: '32px', height: '32px', minWidth: '32px' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="d-flex flex-column gap-3">
              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">Full Name *</label>
                    <input
                      type="text"
                      value={newStudent.name}
                      onChange={e => setNewStudent({ ...newStudent, name: e.target.value })}
                      placeholder="e.g. Yashvardhan Rao"
                      className="form-edupay-input"
                      required
                    />
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">Roll Number *</label>
                    <input
                      type="text"
                      value={newStudent.rollNo}
                      onChange={e => setNewStudent({ ...newStudent, rollNo: e.target.value })}
                      placeholder="e.g. CS2026042"
                      className="form-edupay-input"
                      required
                    />
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">University Email *</label>
                    <input
                      type="email"
                      value={newStudent.email}
                      onChange={e => setNewStudent({ ...newStudent, email: e.target.value })}
                      placeholder="student@edupay.edu"
                      className="form-edupay-input"
                      required
                    />
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">Contact Phone</label>
                    <input
                      type="text"
                      value={newStudent.phone}
                      onChange={e => setNewStudent({ ...newStudent, phone: e.target.value })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">Department / Course</label>
                    <select
                      value={newStudent.courseCode}
                      onChange={e => {
                        const code = e.target.value;
                        const name = code === 'CSE' ? 'Computer Science & Engineering' : (code === 'ECE' ? 'Electronics & Communication Engineering' : 'Mechanical Engineering');
                        setNewStudent({ ...newStudent, courseCode: code, course: name });
                      }}
                      className="form-edupay-select"
                    >
                      <option value="CSE">Computer Science & Engineering</option>
                      <option value="ECE">Electronics & Communication</option>
                      <option value="ME">Mechanical Engineering</option>
                    </select>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">Semester</label>
                    <select
                      value={newStudent.semester}
                      onChange={e => setNewStudent({ ...newStudent, semester: Number(e.target.value) })}
                      className="form-edupay-select"
                    >
                      <option value={1}>Semester 1</option>
                      <option value={2}>Semester 2</option>
                      <option value={3}>Semester 3</option>
                      <option value={4}>Semester 4</option>
                      <option value={5}>Semester 5</option>
                      <option value={6}>Semester 6</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Fee Assignment */}
              <div className="p-3 rounded mt-2" style={{ background: 'rgba(7, 24, 45, 0.6)', border: '1px solid rgba(200, 166, 70, 0.2)' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D8B75C', marginBottom: '8px' }}>
                  Fee Head Assignment (₹)
                </div>
                <div className="row g-2">
                  <div className="col-6 col-sm-4">
                    <label className="form-edupay-label" style={{ fontSize: '0.74rem' }}>Tuition</label>
                    <input
                      type="number"
                      value={newStudent.tuition}
                      onChange={e => setNewStudent({ ...newStudent, tuition: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-edupay-label" style={{ fontSize: '0.74rem' }}>Exam Fee</label>
                    <input
                      type="number"
                      value={newStudent.exam}
                      onChange={e => setNewStudent({ ...newStudent, exam: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-edupay-label" style={{ fontSize: '0.74rem' }}>Library</label>
                    <input
                      type="number"
                      value={newStudent.library}
                      onChange={e => setNewStudent({ ...newStudent, library: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-edupay-label" style={{ fontSize: '0.74rem' }}>Hostel</label>
                    <input
                      type="number"
                      value={newStudent.hostel}
                      onChange={e => setNewStudent({ ...newStudent, hostel: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-edupay-label" style={{ fontSize: '0.74rem' }}>Other Amenities</label>
                    <input
                      type="number"
                      value={newStudent.other}
                      onChange={e => setNewStudent({ ...newStudent, other: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-edupay-label" style={{ fontSize: '0.74rem' }}>Scholarship (Grant)</label>
                    <input
                      type="number"
                      value={newStudent.scholarshipAmount}
                      onChange={e => setNewStudent({ ...newStudent, scholarshipAmount: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="btn-edupay-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-edupay-primary">
                  Enroll & Commit Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {selectedStudentForEdit && (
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
            padding: '1rem',
            overflowY: 'auto'
          }}
          onClick={() => setSelectedStudentForEdit(null)}
        >
          <div
            className="card-navy anim-scale-in"
            style={{ maxWidth: '580px', width: '100%', border: '1.5px solid var(--gold-primary)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <div className="d-flex align-items-center gap-2">
                <Edit2 size={20} color="#D8B75C" />
                <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, color: '#FFFDF8', fontSize: '1.35rem' }}>
                  Edit Student: {selectedStudentForEdit.name}
                </h4>
              </div>
              <button onClick={() => setSelectedStudentForEdit(null)} className="btn-icon-gold" style={{ width: '32px', height: '32px', minWidth: '32px' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="d-flex flex-column gap-3">
              <div className="form-edupay-group">
                <label className="form-edupay-label">Student Name</label>
                <input
                  type="text"
                  value={selectedStudentForEdit.name}
                  onChange={e => setSelectedStudentForEdit({ ...selectedStudentForEdit, name: e.target.value })}
                  className="form-edupay-input"
                  required
                />
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Email</label>
                    <input
                      type="email"
                      value={selectedStudentForEdit.email}
                      onChange={e => setSelectedStudentForEdit({ ...selectedStudentForEdit, email: e.target.value })}
                      className="form-edupay-input"
                      required
                    />
                  </div>
                </div>

                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Phone</label>
                    <input
                      type="text"
                      value={selectedStudentForEdit.phone}
                      onChange={e => setSelectedStudentForEdit({ ...selectedStudentForEdit, phone: e.target.value })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Tuition Fee (₹)</label>
                    <input
                      type="number"
                      value={selectedStudentForEdit.tuition}
                      onChange={e => setSelectedStudentForEdit({ ...selectedStudentForEdit, tuition: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>

                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Paid Amount (₹)</label>
                    <input
                      type="number"
                      value={selectedStudentForEdit.paidAmount}
                      onChange={e => setSelectedStudentForEdit({ ...selectedStudentForEdit, paidAmount: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                <button type="button" onClick={() => setSelectedStudentForEdit(null)} className="btn-edupay-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-edupay-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Details Modal */}
      {selectedStudentForView && (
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
          onClick={() => setSelectedStudentForView(null)}
        >
          <div
            className="card-navy anim-scale-in"
            style={{ maxWidth: '620px', width: '100%', border: '1.5px solid var(--gold-primary)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <div className="d-flex align-items-center gap-3">
                <img src={selectedStudentForView.avatar} alt={selectedStudentForView.name} style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, color: '#FFFDF8', fontSize: '1.35rem' }}>
                    {selectedStudentForView.name}
                  </h4>
                  <div style={{ fontSize: '0.78rem', color: '#D8B75C' }}>
                    Roll No: {selectedStudentForView.rollNo} • {selectedStudentForView.id}
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedStudentForView(null)} className="btn-icon-gold" style={{ width: '32px', height: '32px', minWidth: '32px' }}>
                ✕
              </button>
            </div>

            <div className="d-flex flex-column gap-3" style={{ fontSize: '0.9rem' }}>
              <div className="row g-2">
                <div className="col-6">
                  <span style={{ color: '#9CA9B8', fontSize: '0.78rem' }}>Course / Program:</span>
                  <div style={{ fontWeight: '600', color: '#FFFDF8' }}>{selectedStudentForView.course}</div>
                </div>
                <div className="col-6">
                  <span style={{ color: '#9CA9B8', fontSize: '0.78rem' }}>Semester & Section:</span>
                  <div style={{ fontWeight: '600', color: '#FFFDF8' }}>Semester {selectedStudentForView.semester} (Section {selectedStudentForView.section})</div>
                </div>
                <div className="col-6">
                  <span style={{ color: '#9CA9B8', fontSize: '0.78rem' }}>Email:</span>
                  <div style={{ color: '#FFFDF8' }}>{selectedStudentForView.email}</div>
                </div>
                <div className="col-6">
                  <span style={{ color: '#9CA9B8', fontSize: '0.78rem' }}>Phone:</span>
                  <div style={{ color: '#FFFDF8' }}>{selectedStudentForView.phone}</div>
                </div>
              </div>

              {/* Financial Breakdown */}
              <div className="p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.7)', border: '1px solid rgba(200, 166, 70, 0.2)' }}>
                <div style={{ fontWeight: '700', color: '#D8B75C', textTransform: 'uppercase', fontSize: '0.78rem', marginBottom: '8px' }}>
                  DBMS Ledger Overview
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span>Gross Assigned Fee:</span>
                  <strong>₹{Number(selectedStudentForView.totalFee).toLocaleString('en-IN')}</strong>
                </div>
                <div className="d-flex justify-content-between mb-1" style={{ color: '#34D399' }}>
                  <span>Scholarship Concession:</span>
                  <strong>- ₹{Number(selectedStudentForView.scholarshipAmount).toLocaleString('en-IN')}</strong>
                </div>
                {selectedStudentForView.penaltyAmount > 0 && (
                  <div className="d-flex justify-content-between mb-1" style={{ color: '#F87171' }}>
                    <span>Late Penalty Surcharge:</span>
                    <strong>+ ₹{Number(selectedStudentForView.penaltyAmount).toLocaleString('en-IN')}</strong>
                  </div>
                )}
                <div className="d-flex justify-content-between mb-1 pt-1 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                  <span style={{ fontWeight: '700', color: '#D8B75C' }}>Net Payable:</span>
                  <strong style={{ color: '#D8B75C' }}>₹{Number(selectedStudentForView.payableAmount).toLocaleString('en-IN')}</strong>
                </div>
                <div className="d-flex justify-content-between mb-1" style={{ color: '#34D399' }}>
                  <span>Settled Amount:</span>
                  <strong>₹{Number(selectedStudentForView.paidAmount).toLocaleString('en-IN')}</strong>
                </div>
                <div className="d-flex justify-content-between" style={{ color: selectedStudentForView.pendingAmount > 0 ? '#FBBF24' : '#34D399', fontWeight: '800' }}>
                  <span>Pending Receivables:</span>
                  <span style={{ fontSize: '1.1rem' }}>₹{Number(selectedStudentForView.pendingAmount).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end pt-3 mt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <button onClick={() => setSelectedStudentForView(null)} className="btn-edupay-primary py-1 px-3">
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
