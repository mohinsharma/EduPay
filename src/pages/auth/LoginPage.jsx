import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  GraduationCap,
  ArrowRight,
  Shield,
  Loader2,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { EduPayLogo } from '../../components/common/EduPayLogo';

export const LoginPage = () => {
  const { login, isLoading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState('student'); // 'student' | 'admin'
  const [email, setEmail] = useState('aarav.sharma@apexuniv.edu');
  const [password, setPassword] = useState('edupay@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fromPath = location.state?.from?.pathname;

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    if (newRole === 'admin') {
      setEmail('finance.controller@apexuniv.edu');
    } else {
      setEmail('aarav.sharma@apexuniv.edu');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const user = await login(email, password, role);
      addToast(`Welcome back, ${user.name}!`);
      if (fromPath && ((role === 'admin' && fromPath.startsWith('/admin')) || (role === 'student' && fromPath.startsWith('/student')))) {
        navigate(fromPath, { replace: true });
      } else if (role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Invalid credentials. Please try again.');
    }
  };

  const handleQuickDemoLogin = async (demoRole) => {
    handleRoleChange(demoRole);
    const demoEmail = demoRole === 'admin' ? 'finance.controller@apexuniv.edu' : 'aarav.sharma@apexuniv.edu';
    try {
      const user = await login(demoEmail, 'demo123', demoRole);
      addToast(`Logged in as ${user.name} (${demoRole.toUpperCase()})`);
      if (fromPath && ((demoRole === 'admin' && fromPath.startsWith('/admin')) || (demoRole === 'student' && fromPath.startsWith('/student')))) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(demoRole === 'admin' ? '/admin/dashboard' : '/student/dashboard', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column flex-lg-row" style={{ background: '#0A0A0A' }}>
      {/* Left Cinematic Editorial Showcase (Section 7 & 8) */}
      <div
        className="col-12 col-lg-6 d-flex flex-column justify-content-between p-4 p-md-5 position-relative overflow-hidden"
        style={{
          background: 'linear-gradient(145deg, #000000 0%, #0A0A0A 50%, #151515 100%)',
          borderRight: '1px solid rgba(200, 166, 70, 0.25)',
          minHeight: '400px'
        }}
      >
        {/* Background Floating Geometry */}
        <div
          style={{
            position: 'absolute',
            width: '350px',
            height: '350px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200, 166, 70, 0.08) 0%, transparent 70%)',
            top: '-50px',
            left: '-50px',
            pointerEvents: 'none'
          }}
          className="anim-float"
        />

        <div
          style={{
            position: 'absolute',
            width: '450px',
            height: '450px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.06) 0%, transparent 70%)',
            bottom: '-100px',
            right: '-100px',
            pointerEvents: 'none'
          }}
          className="anim-float-rev"
        />

        {/* Top Branding — Italian Renaissance E Logo (Clicks to /) */}
        <div className="mb-4" style={{ zIndex: 2 }}>
          <EduPayLogo variant="dark" size="lg" isLink={true} />
        </div>

        {/* Center Editorial Manifesto */}
        <div className="my-auto py-4" style={{ zIndex: 2 }}>
          <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3" style={{ background: 'rgba(200, 166, 70, 0.12)', border: '1px solid rgba(200, 166, 70, 0.3)' }}>
            <Sparkles size={13} color="#D8B75C" />
            <span style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.08em', color: '#D8B75C', textTransform: 'uppercase' }}>
              Institutional Fee Architecture
            </span>
          </div>

          <h1
            className="editorial-heading mb-3"
            style={{ fontSize: 'calc(2.2rem + 1.5vw)', lineHeight: 1.1, letterSpacing: '-0.03em' }}
          >
            YOUR EDUCATION.<br />
            <span className="editorial-gold">YOUR FINANCES.</span><br />
            ONE PLACE.
          </h1>

          <div style={{ width: '80px', height: '2px', background: 'var(--gold-gradient)', margin: '1.5rem 0' }} />

          <p style={{ color: '#CBD5E1', fontSize: '1.05rem', maxWidth: '480px', lineHeight: 1.6 }}>
            Manage fees, instantaneous UPI & Card settlements, legally compliant digital receipts, and scholarship grants through one unified institutional portal.
          </p>

          {/* Quick Features */}
          <div className="row g-3 mt-3" style={{ maxWidth: '460px' }}>
            <div className="col-6">
              <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.86rem', color: '#D8B75C' }}>
                <CheckCircle2 size={16} /> <span>1-Click Fee Checkout</span>
              </div>
            </div>
            <div className="col-6">
              <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.86rem', color: '#D8B75C' }}>
                <CheckCircle2 size={16} /> <span>DBMS Atomic Ledger</span>
              </div>
            </div>
            <div className="col-6">
              <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.86rem', color: '#D8B75C' }}>
                <CheckCircle2 size={16} /> <span>Instant E-Receipts</span>
              </div>
            </div>
            <div className="col-6">
              <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.86rem', color: '#D8B75C' }}>
                <CheckCircle2 size={16} /> <span>Scholarship Adjustments</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="d-flex gap-4 pt-3 mt-4" style={{ borderTop: '1px solid rgba(200, 166, 70, 0.15)' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: '700', color: '#D8B75C' }}>
                ₹7.4L
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Active Ledger
              </div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: '700', color: '#34D399' }}>
                100%
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Atomic ACID
              </div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: '700', color: '#FFFDF8' }}>
                0s
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9CA9B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Settlement Drift
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Tag */}
        <div style={{ zIndex: 2, fontSize: '0.76rem', color: '#9CA9B8' }}>
          <span>Apex University Bursar Division • System v2.4</span>
        </div>
      </div>

      {/* Right Interactive Form Area */}
      <div className="col-12 col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5" style={{ background: '#0A0A0A' }}>
        <div style={{ maxWidth: '440px', width: '100%' }}>
          
          <div className="mb-4">
            <span style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.12em', color: '#D8B75C', textTransform: 'uppercase' }}>
              Authentication
            </span>
            <h2 className="editorial-heading my-1" style={{ fontSize: '2rem' }}>
              Welcome back
            </h2>
            <p style={{ color: '#9CA9B8', fontSize: '0.88rem', margin: 0 }}>
              Select your role and enter your institutional credentials to proceed.
            </p>
          </div>

          {/* Student vs Admin Role Selector Pill */}
          <div className="p-1 rounded-pill d-flex gap-1 mb-4" style={{ background: '#151515', border: '1px solid rgba(200, 166, 70, 0.25)' }}>
            <button
              type="button"
              onClick={() => handleRoleChange('student')}
              style={{
                flex: 1,
                padding: '8px 16px',
                borderRadius: '20px',
                background: role === 'student' ? 'var(--gold-gradient)' : 'transparent',
                color: role === 'student' ? '#0A0A0A' : '#9CA9B8',
                fontWeight: '700',
                fontSize: '0.84rem',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.2s'
              }}
            >
              <GraduationCap size={16} />
              <span>Student Portal</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              style={{
                flex: 1,
                padding: '8px 16px',
                borderRadius: '20px',
                background: role === 'admin' ? 'var(--gold-gradient)' : 'transparent',
                color: role === 'admin' ? '#0A0A0A' : '#9CA9B8',
                fontWeight: '700',
                fontSize: '0.84rem',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.2s'
              }}
            >
              <Shield size={16} />
              <span>Admin / Bursar</span>
            </button>
          </div>

          {/* One-click Demo Exploration Shortcuts */}
          <div className="p-2 rounded mb-4" style={{ background: 'rgba(200, 166, 70, 0.08)', border: '1px solid rgba(200, 166, 70, 0.2)' }}>
            <div style={{ fontSize: '0.72rem', color: '#D8B75C', fontWeight: '700', textTransform: 'uppercase', marginBottom: '6px' }}>
              ⚡ Quick Demo 1-Click Login
            </div>
            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('student')}
                className="btn-edupay-secondary flex-fill py-1 px-2"
                style={{ fontSize: '0.76rem', minHeight: '32px' }}
              >
                <GraduationCap size={13} /> Aarav (Student)
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('admin')}
                className="btn-edupay-secondary flex-fill py-1 px-2"
                style={{ fontSize: '0.76rem', minHeight: '32px' }}
              >
                <Shield size={13} /> Dean (Admin)
              </button>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="d-flex flex-column gap-3">
            <div className="form-edupay-group mb-0">
              <label className="form-edupay-label">University Email</label>
              <div className="position-relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-edupay-input"
                  placeholder="name@apexuniv.edu"
                  required
                />
              </div>
            </div>

            <div className="form-edupay-group mb-0">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-edupay-label mb-0">Password</label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); addToast('Password reset link dispatched to registered email.', 'info'); }} style={{ fontSize: '0.75rem', color: '#D8B75C', textDecoration: 'none' }}>
                  Forgot Password?
                </a>
              </div>
              <div className="position-relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-edupay-input pe-5"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#9CA9B8',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-between my-1" style={{ fontSize: '0.84rem' }}>
              <label className="d-flex align-items-center gap-2" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: '#C8A646' }}
                />
                <span style={{ color: '#CBD5E1' }}>Remember this device</span>
              </label>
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
              style={{ fontSize: '0.95rem' }}
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="anim-spin-slow" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In as {role === 'admin' ? 'Administrator' : 'Student'}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div className="text-center mt-4 pt-3 border-top" style={{ borderColor: 'rgba(200, 166, 70, 0.15)', fontSize: '0.84rem', color: '#9CA9B8' }}>
            New student or faculty?{' '}
            <Link to="/signup" style={{ color: '#D8B75C', textDecoration: 'none', fontWeight: '600' }}>
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
