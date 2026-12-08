import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Icon from '../../Components/IconComponent/Icon';
import BrandLogo from '../../Components/BrandLogoComponent/BrandLogo';
import ThemeToggle from '../../Components/ThemeToggleComponent/ThemeToggle';
import { useAuth } from '../../Context/AuthContext';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [activeRole, setActiveRole] = useState('buyer'); // 'buyer' | 'manager' | 'admin'
  const [showPassword, setShowPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  useEffect(() => {
    if (location.hash === '#register' || location.pathname === '/signup') {
      setIsRegister(true);
    } else {
      setIsRegister(false);
    }
  }, [location]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await login({ email: loginEmail.trim(), password: loginPassword }, activeRole);
      if (res.success) {
        showToast(`Welcome back, ${res.user.fullName || res.user.name}!`);
        const resolvedRole = (res.user.role || activeRole).toLowerCase();
        if (resolvedRole === 'admin') navigate('/admin');
        else if (resolvedRole === 'manager') navigate('/manager');
        else navigate('/buyer');
      } else {
        showToast(res.message || 'Sign in failed', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (regPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await register({
        fullName: regName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        password: regPassword,
      });
      if (res.success) {
        showToast(res.message || 'Account created! Awaiting admin approval.');
        setIsRegister(false);
        setLoginEmail(regEmail.trim());
        setRegPassword('');
      } else {
        showToast(res.message || 'Registration failed', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ax">
      <div className="auth-theme">
        <ThemeToggle />
      </div>

      <div className="ax-card">
        <i className="ax-shape ax-s1"></i>
        <i className="ax-shape ax-s3"></i>
        <i className="ax-shape ax-s2"></i>
        <i className="ax-shape ax-s4"></i>

        <aside className="ax-art">
          <BrandLogo to="/" variant="dark" />
          <h2>Welcome</h2>
          <h3>To your stock control portal</h3>
          <p>
            Track live inventory, manage purchase orders and keep every movement accountable. One account, the right portal for your role.
          </p>
        </aside>

        <main className="ax-form">
          {!isRegister ? (
            <div id="login-box">
              <h1>Sign in</h1>
              <p className="ax-sub">Choose your portal and enter your credentials to continue.</p>

              <div className="ax-roles" role="group" aria-label="Portal">
                <button
                  type="button"
                  className={activeRole === 'buyer' ? 'active' : ''}
                  onClick={() => setActiveRole('buyer')}
                >
                  <Icon name="cart" />
                  Buyer
                </button>
                <button
                  type="button"
                  className={activeRole === 'manager' ? 'active' : ''}
                  onClick={() => setActiveRole('manager')}
                >
                  <Icon name="box" />
                  Manager
                </button>
                <button
                  type="button"
                  className={activeRole === 'admin' ? 'active' : ''}
                  onClick={() => setActiveRole('admin')}
                >
                  <Icon name="shield" />
                  Admin
                </button>
              </div>

              <form id="login-form" onSubmit={handleLoginSubmit}>
                <div className="ax-field">
                  <label className="hide" htmlFor="le">Email address</label>
                  <Icon name="user" />
                  <input
                    id="le"
                    type="email"
                    placeholder="Email address"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>

                <div className="ax-field">
                  <label className="hide" htmlFor="lp">Password</label>
                  <Icon name="lock" />
                  <input
                    id="lp"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="show"
                    onClick={() => setShowPassword(prev => !prev)}
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>

                <div className="ax-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />{' '}
                    Remember me
                  </label>
                  <Link to="/forgot">Forgot password?</Link>
                </div>

                <button className="ax-btn solid" type="submit" disabled={submitting}>
                  {submitting ? 'Signing in...' : 'Sign in'}
                </button>
                <div className="ax-or">or</div>
                <button
                  className="ax-btn line"
                  type="button"
                  onClick={() => showToast('Company single sign-on is not enabled in this demo')}
                >
                  Sign in with company ID
                </button>
              </form>

              <p className="ax-foot">
                Don't have an account?{' '}
                <button
                  type="button"
                  className="ax-link"
                  onClick={() => setIsRegister(true)}
                >
                  Sign up
                </button>
              </p>
            </div>
          ) : (
            <div id="register-box">
              <h1>Create account</h1>
              <p className="ax-sub">Buyer accounts are free. Manager access is granted by an administrator.</p>

              <form id="register-form" onSubmit={handleRegisterSubmit}>
                <div className="ax-field">
                  <label className="hide" htmlFor="rn">Full name</label>
                  <Icon name="user" />
                  <input
                    id="rn"
                    type="text"
                    placeholder="Full name"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                  />
                </div>

                <div className="ax-field">
                  <label className="hide" htmlFor="re">Email address</label>
                  <Icon name="mail" />
                  <input
                    id="re"
                    type="email"
                    placeholder="Email address"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                  />
                </div>

                <div className="ax-field">
                  <label className="hide" htmlFor="rph">Mobile number</label>
                  <Icon name="phone" />
                  <input
                    id="rph"
                    type="tel"
                    placeholder="Mobile number"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                  />
                </div>

                <div className="ax-field">
                  <label className="hide" htmlFor="rp">Password (min 6 characters)</label>
                  <Icon name="lock" />
                  <input
                    id="rp"
                    type={showRegPassword ? 'text' : 'password'}
                    placeholder="Password (min 6 characters)"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="show"
                    onClick={() => setShowRegPassword(prev => !prev)}
                  >
                    {showRegPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>

                <button className="ax-btn solid" type="submit" disabled={submitting} style={{ marginTop: '6px' }}>
                  {submitting ? 'Creating account...' : 'Create account'}
                </button>
              </form>

              <p className="ax-foot">
                Already registered?{' '}
                <button
                  type="button"
                  className="ax-link"
                  onClick={() => setIsRegister(false)}
                >
                  Sign in
                </button>
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
