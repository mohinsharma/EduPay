import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  User,
  Mail,
  Lock,
  Building,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const SignupPage = () => {
  const { signup, isLoading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [course, setCourse] = useState('Computer Science & Engineering');
  const [semester, setSemester] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setErrorMsg('Please complete all mandatory registration fields.');
      return;
    }

    try {
      await signup({
        name,
        rollNo: rollNo || `CS2026${Math.floor(100 + Math.random() * 899)}`,
        email,
        password,
        course,
        semester: Number(semester),
        role: 'student'
      });
      addToast('Account created successfully! Welcome to EDUPAY.');
      navigate('/student/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Signup failed.');
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column flex-lg-row" style={{ background: '#07182D' }}>
      {/* Left Editorial Promo */}
      <div
        className="col-12 col-lg-5 d-flex flex-column justify-content-between p-4 p-md-5"
        style={{
          background: 'linear-gradient(145deg, #07182D 0%, #0B2341 100%)',
          borderRight: '1px solid rgba(200, 166, 70, 0.25)'
        }}
      >
        <div className="d-flex align-items-center gap-2 mb-4">
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: '#07182D',
              border: '1.5px solid #C8A646',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D8B75C',
              fontSize: '1.3rem',
              fontWeight: '700',
              fontFamily: 'var(--font-serif)'
            }}
          >
            E
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: '800', letterSpacing: '0.08em', color: '#FFFDF8' }}>
            EDU<span style={{ color: '#C8A646' }}>PAY</span>
          </div>
        </div>

        <div className="my-auto py-4">
          <h2 className="editorial-heading mb-3" style={{ fontSize: '2.4rem' }}>
            Begin your seamless academic journey.
          </h2>
          <p style={{ color: '#9CA9B8', fontSize: '0.98rem', lineHeight: 1.6 }}>
            Join thousands of Apex University students leveraging instant fee settlements, automated scholarship deductions, and verifiable digital receipts.
          </p>
        </div>

        <div style={{ fontSize: '0.78rem', color: '#9CA9B8' }}>
          © 2026 Apex University EDUPAY Architecture
        </div>
      </div>

      {/* Right Form */}
      <div className="col-12 col-lg-7 d-flex align-items-center justify-content-center p-4 p-md-5">
        <div className="card-navy anim-scale-in p-4 p-md-5" style={{ maxWidth: '540px', width: '100%', border: '1.5px solid rgba(200, 166, 70, 0.35)' }}>
          <h2 className="editorial-heading mb-1" style={{ fontSize: '1.8rem' }}>
            Student Enrollment Registration
          </h2>
          <p style={{ color: '#9CA9B8', fontSize: '0.86rem', marginBottom: '1.5rem' }}>
            Create your university account to access your personalized fee ledger.
          </p>

          <form onSubmit={handleSignup} className="d-flex flex-column gap-3">
            <div className="row g-2">
              <div className="col-12 col-sm-6">
                <div className="form-edupay-group mb-0">
                  <label className="form-edupay-label">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Maya Iyer"
                    className="form-edupay-input"
                    required
                  />
                </div>
              </div>
              <div className="col-12 col-sm-6">
                <div className="form-edupay-group mb-0">
                  <label className="form-edupay-label">Roll Number</label>
                  <input
                    type="text"
                    value={rollNo}
                    onChange={e => setRollNo(e.target.value)}
                    placeholder="e.g. CS2026099"
                    className="form-edupay-input"
                  />
                </div>
              </div>
            </div>

            <div className="form-edupay-group mb-0">
              <label className="form-edupay-label">University Email *</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="student@apexuniv.edu"
                className="form-edupay-input"
                required
              />
            </div>

            <div className="row g-2">
              <div className="col-12 col-sm-6">
                <div className="form-edupay-group mb-0">
                  <label className="form-edupay-label">Program</label>
                  <select
                    value={course}
                    onChange={e => setCourse(e.target.value)}
                    className="form-edupay-select"
                  >
                    <option value="Computer Science & Engineering">Computer Science & Eng</option>
                    <option value="Electronics & Communication Engineering">Electronics & Comm</option>
                    <option value="Mechanical Engineering">Mechanical Eng</option>
                  </select>
                </div>
              </div>

              <div className="col-12 col-sm-6">
                <div className="form-edupay-group mb-0">
                  <label className="form-edupay-label">Semester</label>
                  <select
                    value={semester}
                    onChange={e => setSemester(e.target.value)}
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

            <div className="form-edupay-group mb-0">
              <label className="form-edupay-label">Password *</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-edupay-input"
                required
              />
            </div>

            {errorMsg && (
              <div className="p-2 rounded text-danger" style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #EF4444', fontSize: '0.82rem' }}>
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-edupay-primary py-3 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="anim-spin-slow" />
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <span>Create Student Account</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="text-center mt-3 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.15)', fontSize: '0.84rem', color: '#9CA9B8' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#D8B75C', textDecoration: 'none', fontWeight: '600' }}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
