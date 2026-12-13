import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Building,
  CheckCircle2,
  Receipt,
  BookOpen,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { useToast } from '../../context/ToastContext';

export const FeeManagementPage = () => {
  const { feeStructures, addFeeStructure, updateFeeStructure } = useData();
  const { addToast } = useToast();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingStructure, setEditingStructure] = useState(null);

  const [form, setForm] = useState({
    course: 'Computer Science & Engineering',
    courseCode: 'CSE',
    semester: 6,
    academicYear: '2026-2027',
    tuition: 55000,
    exam: 5000,
    library: 2000,
    hostel: 30000,
    other: 3000
  });

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    await addFeeStructure(form);
    setIsCreateModalOpen(false);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    await updateFeeStructure(editingStructure.id, editingStructure);
    setEditingStructure(null);
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Fee Structure & Academic Tariff Catalog"
        subtitle="Configure semester tuition heads, hostel amenities, and examination fees across university departments"
        breadcrumbs={[
          { label: 'Admin Portal', link: '/admin/dashboard' },
          { label: 'Fee Structures' }
        ]}
        actions={
          <button onClick={() => setIsCreateModalOpen(true)} className="btn-edupay-primary">
            <Plus size={16} />
            <span>Create Fee Structure</span>
          </button>
        }
      />

      {/* Grid of Fee Structure Cards */}
      <div className="row g-4 mb-4">
        {feeStructures.map((fs) => (
          <div key={fs.id} className="col-12 col-lg-6">
            <div className="card-navy h-100 d-flex flex-column justify-content-between p-4 hover-lift">
              <div>
                <div className="d-flex align-items-start justify-content-between mb-3">
                  <div>
                    <span className="badge-status badge-gold" style={{ fontSize: '0.68rem', marginBottom: '4px' }}>
                      {fs.courseCode} • SEMESTER {fs.semester}
                    </span>
                    <h4 className="editorial-heading mt-1 mb-0" style={{ fontSize: '1.35rem' }}>
                      {fs.course}
                    </h4>
                    <div style={{ fontSize: '0.78rem', color: '#9CA9B8' }}>Academic Year: {fs.academicYear}</div>
                  </div>

                  <div className="text-end">
                    <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#D8B75C', fontFamily: 'var(--font-mono)' }}>
                      ₹{Number(fs.total ?? fs.totalFee ?? 0).toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#9CA9B8' }}>Total Annual Gross</div>
                  </div>
                </div>

                {/* Breakdown List */}
                <div className="d-flex flex-column gap-2 mb-3" style={{ fontSize: '0.86rem' }}>
                  <div className="d-flex justify-content-between p-2 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)' }}>
                    <span style={{ color: '#CBD5E1' }}>Tuition Head:</span>
                    <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{Number(fs.tuition ?? fs.tuitionFee ?? 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="d-flex justify-content-between p-2 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)' }}>
                    <span style={{ color: '#CBD5E1' }}>Examination & Assessment:</span>
                    <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{Number(fs.exam ?? fs.examFee ?? 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="d-flex justify-content-between p-2 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)' }}>
                    <span style={{ color: '#CBD5E1' }}>Library & Digital Journals:</span>
                    <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{Number(fs.library ?? fs.libraryFee ?? 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="d-flex justify-content-between p-2 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)' }}>
                    <span style={{ color: '#CBD5E1' }}>Hostel & Residential Amenities:</span>
                    <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{Number(fs.hostel ?? fs.hostelFee ?? 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="d-flex justify-content-between p-2 rounded" style={{ background: 'rgba(7, 24, 45, 0.6)' }}>
                    <span style={{ color: '#CBD5E1' }}>Other Campus Facilities:</span>
                    <strong style={{ color: '#FFFDF8', fontFamily: 'var(--font-mono)' }}>₹{Number(fs.other ?? ((fs.labFee || 0) + (fs.sportsFee || 0))).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                <button
                  onClick={() => setEditingStructure(fs)}
                  className="btn-edupay-secondary py-1 px-3"
                  style={{ fontSize: '0.82rem' }}
                >
                  <Edit2 size={14} />
                  <span>Edit Tariff</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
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
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="card-navy anim-scale-in"
            style={{ maxWidth: '560px', width: '100%', border: '1.5px solid var(--gold-primary)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <div className="d-flex align-items-center gap-2">
                <Receipt size={20} color="#D8B75C" />
                <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, color: '#FFFDF8', fontSize: '1.35rem' }}>
                  Create Department Fee Structure
                </h4>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="btn-icon-gold" style={{ width: '32px', height: '32px', minWidth: '32px' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="d-flex flex-column gap-3">
              <div className="form-edupay-group">
                <label className="form-edupay-label">Program / Department</label>
                <select
                  value={form.courseCode}
                  onChange={e => {
                    const code = e.target.value;
                    const name = code === 'CSE' ? 'Computer Science & Engineering' : (code === 'ECE' ? 'Electronics & Communication Engineering' : 'Mechanical Engineering');
                    setForm({ ...form, courseCode: code, course: name });
                  }}
                  className="form-edupay-select"
                >
                  <option value="CSE">Computer Science & Engineering</option>
                  <option value="ECE">Electronics & Communication</option>
                  <option value="ME">Mechanical Engineering</option>
                </select>
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Tuition Fee (₹)</label>
                    <input
                      type="number"
                      value={form.tuition}
                      onChange={e => setForm({ ...form, tuition: Number(e.target.value) })}
                      className="form-edupay-input"
                      required
                    />
                  </div>
                </div>
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Examination Fee (₹)</label>
                    <input
                      type="number"
                      value={form.exam}
                      onChange={e => setForm({ ...form, exam: Number(e.target.value) })}
                      className="form-edupay-input"
                      required
                    />
                  </div>
                </div>
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Library Fee (₹)</label>
                    <input
                      type="number"
                      value={form.library}
                      onChange={e => setForm({ ...form, library: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Hostel Fee (₹)</label>
                    <input
                      type="number"
                      value={form.hostel}
                      onChange={e => setForm({ ...form, hostel: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="btn-edupay-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-edupay-primary">
                  Save Structure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingStructure && (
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
          onClick={() => setEditingStructure(null)}
        >
          <div
            className="card-navy anim-scale-in"
            style={{ maxWidth: '560px', width: '100%', border: '1.5px solid var(--gold-primary)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
              <div className="d-flex align-items-center gap-2">
                <Edit2 size={20} color="#D8B75C" />
                <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, color: '#FFFDF8', fontSize: '1.35rem' }}>
                  Edit Tariff: {editingStructure.courseCode}
                </h4>
              </div>
              <button onClick={() => setEditingStructure(null)} className="btn-icon-gold" style={{ width: '32px', height: '32px', minWidth: '32px' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="d-flex flex-column gap-3">
              <div className="row g-2">
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Tuition Fee (₹)</label>
                    <input
                      type="number"
                      value={editingStructure.tuition}
                      onChange={e => setEditingStructure({ ...editingStructure, tuition: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>
                <div className="col-6">
                  <div className="form-edupay-group">
                    <label className="form-edupay-label">Hostel Fee (₹)</label>
                    <input
                      type="number"
                      value={editingStructure.hostel}
                      onChange={e => setEditingStructure({ ...editingStructure, hostel: Number(e.target.value) })}
                      className="form-edupay-input"
                    />
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                <button type="button" onClick={() => setEditingStructure(null)} className="btn-edupay-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-edupay-primary">
                  Update Structure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
