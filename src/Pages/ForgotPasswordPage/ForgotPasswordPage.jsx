import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../Components/IconComponent/Icon';
import ThemeToggle from '../../Components/ThemeToggleComponent/ThemeToggle';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [method, setMethod] = useState('email'); // 'email' | 'sms'
  const [target, setTarget] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast(`Verification code sent to ${target || 'your registered contact'}`);
    localStorage.setItem('sp-otp-target', target);
    navigate('/otp');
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
          <h2>Forgot?</h2>
          <h3>We will help you get back in</h3>
          <p>
            Enter the e-mail address or mobile number linked to your StockPulse account and we will send a 6-digit verification code.
          </p>
          <div className="ax-steps">
            <i className="on"></i>
            <i></i>
            <i></i>
          </div>
        </aside>

        <main className="ax-form">
          <Link to="/login" className="back">
            <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>
              <Icon name="arrow" />
            </span>
            Back to sign in
          </Link>

          <h1>Forgot password</h1>
          <p className="ax-sub">Choose where we should send your one-time password (OTP).</p>

          <div className="ax-methods">
            <button
              type="button"
              className={method === 'email' ? 'active' : ''}
              onClick={() => setMethod('email')}
            >
              <Icon name="mail" />
              <span>
                <b>E-mail</b>
                <small>Code sent to inbox</small>
              </span>
            </button>
            <button
              type="button"
              className={method === 'sms' ? 'active' : ''}
              onClick={() => setMethod('sms')}
            >
              <Icon name="phone" />
              <span>
                <b>SMS</b>
                <small>Code sent to mobile</small>
              </span>
            </button>
          </div>

          <form id="forgot-form" onSubmit={handleSubmit}>
            <div className="ax-field">
              <label className="hide" htmlFor="fp-input">
                {method === 'email' ? 'Work e-mail' : 'Mobile number'}
              </label>
              <Icon name={method === 'email' ? 'mail' : 'phone'} />
              <input
                id="fp-input"
                type={method === 'email' ? 'email' : 'tel'}
                placeholder={method === 'email' ? 'you@company.com' : '+94 7X XXX XXXX'}
                required
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
            </div>

            <div className="ax-hint">
              <Icon name="shield" />
              <span>
                The code is valid for 10 minutes. For your security, never share it with anyone, including StockPulse staff.
              </span>
            </div>

            <button className="ax-btn solid" type="submit">
              Send OTP
            </button>
          </form>

          <p className="ax-foot">
            Remembered it? <Link className="ax-link" to="/login">Sign in</Link>
          </p>
        </main>
      </div>
    </div>
  );
}
