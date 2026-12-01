import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../Components/IconComponent/Icon';
import ThemeToggle from '../../Components/ThemeToggleComponent/ThemeToggle';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

export default function OtpVerifyPage() {
  const navigate = useNavigate();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(120);
  const [canResend, setCanResend] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const inputRefs = useRef([]);

  const target = localStorage.getItem('sp-otp-target') || 'your registered contact';

  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleChange = (index, value) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);
    setErrorMsg('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().slice(0, 6);
    if (/^\d+$/.test(pasteData)) {
      const newDigits = pasteData.split('');
      while (newDigits.length < 6) newDigits.push('');
      setDigits(newDigits);
      inputRefs.current[Math.min(pasteData.length, 5)]?.focus();
    }
  };

  const handleResend = () => {
    setTimer(120);
    setCanResend(false);
    setDigits(['', '', '', '', '', '']);
    showToast('A new 6-digit code has been sent.');
    inputRefs.current[0]?.focus();
  };

  const isComplete = digits.every(d => d !== '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const code = digits.join('');
    if (code === '000000') {
      setErrorMsg('Invalid verification code. Please check and try again.');
      return;
    }
    showToast('Identity verified successfully.');
    navigate('/reset');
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
          <h2>Verify</h2>
          <h3>Check your messages</h3>
          <p>
            For your security we need to confirm it is really you. Enter the 6-digit code we just sent.
          </p>
          <div className="ax-steps">
            <i className="on"></i>
            <i className="on"></i>
            <i></i>
          </div>
        </aside>

        <main className="ax-form">
          <Link to="/forgot" className="back">
            <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>
              <Icon name="arrow" />
            </span>
            Change e-mail or number
          </Link>

          <h1>Enter OTP</h1>
          <p className="ax-sub">
            We sent a 6-digit code to <b style={{ color: 'var(--text)' }}>{target}</b>.
          </p>

          <form id="otp-form" onSubmit={handleSubmit} onPaste={handlePaste}>
            <div className={`otp ${errorMsg ? 'err' : ''}`} role="group" aria-label="6-digit code">
              {digits.map((digit, i) => (
                <input
                  key={i}
                  ref={el => (inputRefs.current[i] = el)}
                  inputMode="numeric"
                  maxLength={1}
                  autoComplete="one-time-code"
                  aria-label={`Digit ${i + 1}`}
                  value={digit}
                  className={digit ? 'filled' : ''}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  autoFocus={i === 0}
                />
              ))}
            </div>

            {errorMsg && <div className="ax-msg">{errorMsg}</div>}

            <div className="ax-meta">
              <span>
                Code expires in <b>{formatTime(timer)}</b>
              </span>
              <span>
                Didn't get it?{' '}
                {canResend ? (
                  <button type="button" onClick={handleResend} className="ax-link font-semibold">
                    Resend OTP
                  </button>
                ) : (
                  <span className="opacity-50">Resend in {formatTime(timer)}</span>
                )}
              </span>
            </div>

            <button className="ax-btn solid" type="submit" disabled={!isComplete}>
              Verify &amp; continue
            </button>
          </form>

          <p className="ax-foot" style={{ marginTop: '18px' }}>
            Demo mode: any 6 digits work except 000000.
          </p>
        </main>
      </div>
    </div>
  );
}
