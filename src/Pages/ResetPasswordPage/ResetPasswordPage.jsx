import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../Components/IconComponent/Icon';
import ThemeToggle from '../../Components/ThemeToggleComponent/ThemeToggle';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isDone, setIsDone] = useState(false);

  // Validate rules
  const hasMinLength = password.length >= 8;
  const hasUpperLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const strength = [hasMinLength, hasUpperLower, hasNumber, hasSymbol].filter(Boolean).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }
    if (strength < 3) {
      setErrorMsg('Please choose a stronger password');
      return;
    }
    setErrorMsg('');
    setIsDone(true);
    showToast('Password updated successfully');
  };

  return (
    <div className="ax min-h-screen">
      <div className="auth-theme">
        <ThemeToggle />
      </div>

      <div className="ax-card">
        <i className="ax-shape ax-s1"></i>
        <i className="ax-shape ax-s3"></i>
        <i className="ax-shape ax-s2"></i>
        <i className="ax-shape ax-s4"></i>

        <aside className="ax-art">
          <Link to="/" className="logo">
            <span className="logo-mark"><Icon name="pulse" /></span>
            StockPulse
          </Link>
          <h2>Almost there</h2>
          <h3>Create a new password</h3>
          <p>
            Choose a strong password you have not used before. You will use it the next time you sign in.
          </p>
          <div className="ax-steps">
            <i className="on"></i>
            <i className="on"></i>
            <i className="on"></i>
          </div>
        </aside>

        <main className="ax-form">
          {!isDone ? (
            <div id="reset-box">
              <h1>New password</h1>
              <p className="ax-sub">Your identity is verified. Set a new password for your account.</p>

              <form id="reset-form" onSubmit={handleSubmit}>
                <div className="ax-field">
                  <label className="hide" htmlFor="np">New password</label>
                  <Icon name="lock" />
                  <input
                    id="np"
                    type={showPass ? 'text' : 'password'}
                    placeholder="New password"
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg('');
                    }}
                  />
                  <button
                    type="button"
                    className="show"
                    onClick={() => setShowPass(prev => !prev)}
                  >
                    {showPass ? 'HIDE' : 'SHOW'}
                  </button>
                </div>

                <div className="ax-meter" data-s={strength}>
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </div>

                <div className="ax-rules">
                  <span className={hasMinLength ? 'ok' : ''}>8+ characters</span>
                  <span className={hasUpperLower ? 'ok' : ''}>Upper &amp; lower case</span>
                  <span className={hasNumber ? 'ok' : ''}>At least one number</span>
                  <span className={hasSymbol ? 'ok' : ''}>One symbol (!@#$)</span>
                </div>

                <div className="ax-field">
                  <label className="hide" htmlFor="cp">Confirm new password</label>
                  <Icon name="lock" />
                  <input
                    id="cp"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Confirm new password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrorMsg('');
                    }}
                  />
                  <button
                    type="button"
                    className="show"
                    onClick={() => setShowConfirm(prev => !prev)}
                  >
                    {showConfirm ? 'HIDE' : 'SHOW'}
                  </button>
                </div>

                {errorMsg && <div className="ax-msg">{errorMsg}</div>}

                <button
                  className="ax-btn solid"
                  type="submit"
                  disabled={!password || !confirmPassword || strength < 3}
                >
                  Reset password
                </button>
              </form>
            </div>
          ) : (
            <div id="done-box" className="ax-done">
              <div className="tick">
                <Icon name="check" />
              </div>
              <h1>Password updated</h1>
              <p className="ax-sub">
                Your password has been changed. You can now sign in with your new password.
              </p>
              <Link to="/login" className="ax-btn solid">
                Back to sign in
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
