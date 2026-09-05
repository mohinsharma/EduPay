import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  Award,
  ShieldCheck,
  Calendar,
  Building,
  Key,
  CheckCircle2,
  Edit2,
  Save
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { useToast } from '../../context/ToastContext';

export const ProfilePage = () => {
  const { currentUser, role, isStudent, isAdmin } = useAuth();
  const { students, adminProfile } = useData();
  const { addToast } = useToast();

  const student = isStudent
    ? (students.find(s => s.id === currentUser?.id) || students[0])
    : null;

  const [isEditing, setIsEditing] = useState(false);
  const [phone, setPhone] = useState(student ? student.phone : adminProfile.phone);
  const [address, setAddress] = useState(student ? student.address : adminProfile.office);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setIsEditing(false);
    addToast('Profile contact preferences updated successfully.');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      addToast('Please enter both current and new password.', 'error');
      return;
    }
    setOldPassword('');
    setNewPassword('');
    addToast('Password changed successfully.');
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Institutional Identity & Profile"
        subtitle="Manage your university credentials, contact records, and authentication security"
        breadcrumbs={[
          { label: isStudent ? 'Student Portal' : 'Admin Portal', link: isStudent ? '/student/dashboard' : '/admin/dashboard' },
          { label: 'Profile' }
        ]}
      />

      <div className="row g-4 mb-5">
        {/* Left ID Card */}
        <div className="col-12 col-lg-4">
          <div className="card-navy text-center p-4 h-100 d-flex flex-column align-items-center justify-content-between">
            <div className="w-100">
              <div className="position-relative d-inline-block mb-3">
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                  alt={currentUser?.name}
                  style={{
                    width: '110px',
                    height: '110px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid var(--gold-primary)',
                    boxShadow: '0 0 25px rgba(200, 166, 70, 0.3)'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: '4px',
                    right: '4px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#10B981',
                    border: '2px solid #07182D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFF'
                  }}
                >
                  <CheckCircle2 size={14} />
                </div>
              </div>

              <h3 className="editorial-heading mb-1" style={{ fontSize: '1.5rem' }}>
                {isStudent ? student?.name : adminProfile.name}
              </h3>

              <div style={{ color: '#D8B75C', fontSize: '0.86rem', fontWeight: '600' }}>
                {isStudent ? `Roll No: ${student?.rollNo}` : adminProfile.title}
              </div>

              <div className="my-3">
                <span className={`badge-status ${isStudent ? 'badge-gold' : 'badge-status-neutral'}`} style={{ fontSize: '0.72rem' }}>
                  {isStudent ? `${student?.courseCode} • SEMESTER ${student?.semester}` : adminProfile.department}
                </span>
              </div>

              <hr className="gold-divider-subtle my-3" />

              {isStudent && (
                <div className="p-3 rounded text-start mb-3" style={{ background: 'rgba(7, 24, 45, 0.7)', border: '1px solid rgba(200, 166, 70, 0.2)', fontSize: '0.84rem' }}>
                  <div className="d-flex justify-content-between mb-1">
                    <span style={{ color: '#9CA9B8' }}>Fee Clearance:</span>
                    <span className={`badge-status ${student?.feeStatus === 'PAID' ? 'badge-status-paid' : 'badge-status-partial'}`}>
                      {student?.feeStatus}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span style={{ color: '#9CA9B8' }}>Active Grant:</span>
                    <strong style={{ color: '#34D399' }}>₹{Number(student?.scholarshipAmount || 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span style={{ color: '#9CA9B8' }}>Outstanding Dues:</span>
                    <strong style={{ color: '#FBBF24' }}>₹{Number(student?.pendingAmount || 0).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              )}
            </div>

            <div style={{ fontSize: '0.74rem', color: '#9CA9B8' }}>
              Apex University Digital ID • Verified
            </div>
          </div>
        </div>

        {/* Right Details & Edit Form */}
        <div className="col-12 col-lg-8">
          <div className="card-navy p-4 p-md-5 mb-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h4 className="editorial-heading mb-0" style={{ fontSize: '1.4rem' }}>
                Academic & Contact Information
              </h4>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="btn-edupay-secondary py-1 px-3"
                style={{ fontSize: '0.82rem' }}
              >
                <Edit2 size={14} />
                <span>{isEditing ? 'Cancel Edit' : 'Edit Contact'}</span>
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="d-flex flex-column gap-3">
              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">University Email</label>
                    <input
                      type="text"
                      disabled
                      value={isStudent ? student?.email : adminProfile.email}
                      className="form-edupay-input"
                      style={{ opacity: 0.7 }}
                    />
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">Contact Number</label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="form-edupay-input"
                    />
                  </div>
                </div>

                <div className="col-12">
                  <div className="form-edupay-group mb-0">
                    <label className="form-edupay-label">{isStudent ? 'Residential Campus Address' : 'Office Location'}</label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      className="form-edupay-input"
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="d-flex justify-content-end pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.2)' }}>
                  <button type="submit" className="btn-edupay-primary">
                    <Save size={16} /> Save Changes
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Change Password Card */}
          <div className="card-navy p-4 p-md-5">
            <h4 className="editorial-heading mb-3" style={{ fontSize: '1.4rem' }}>
              Authentication & Password Security
            </h4>
            <form onSubmit={handleChangePassword} className="row g-3 align-items-end">
              <div className="col-12 col-sm-5">
                <div className="form-edupay-group mb-0">
                  <label className="form-edupay-label">Current Password</label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={e => setOldPassword(e.target.value)}
                    placeholder="••••••••"
                    className="form-edupay-input"
                  />
                </div>
              </div>

              <div className="col-12 col-sm-5">
                <div className="form-edupay-group mb-0">
                  <label className="form-edupay-label">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="form-edupay-input"
                  />
                </div>
              </div>

              <div className="col-12 col-sm-2">
                <button type="submit" className="btn-edupay-secondary w-100 py-2">
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
