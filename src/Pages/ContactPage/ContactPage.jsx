import React, { useState } from 'react';
import HeaderComponent from '../../Components/HeaderComponent/HeaderComponent';
import FooterComponent from '../../Components/FooterComponent/FooterComponent';
import Icon from '../../Components/IconComponent/Icon';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';
import { useScrollReveal } from '../../utils/useScrollReveal';

export default function ContactPage() {
  useScrollReveal();
  const [formData, setFormData] = useState({
    fullName: '',
    company: '',
    email: '',
    phone: '',
    enquiryType: 'Request a demo',
    skus: 'Under 500',
    message: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Enquiry sent. Our team will reply within one business day.');
    setFormData({
      fullName: '',
      company: '',
      email: '',
      phone: '',
      enquiryType: 'Request a demo',
      skus: 'Under 500',
      message: '',
    });
  };

  return (
    <>
      <HeaderComponent />
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="eyebrow rise">Contact us</span>
            <h1 className="rise" style={{ '--d': 1 }}>
              Talk to the StockPulse team
            </h1>
            <p className="rise" style={{ '--d': 2 }}>
              Request a demo, ask about onboarding your warehouse, or raise a support issue. We reply within one business day.
            </p>
          </div>
        </section>

        <section>
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">Direct channels</span>
              <h2>Reach our warehouse &amp; operations desk</h2>
            </div>
            <div className="grid" style={{ gridTemplateColumns: '1.2fr .8fr', gap: '28px', alignItems: 'start' }}>
              <form className="panel" data-reveal="left" onSubmit={handleSubmit}>
                <h3 style={{ fontSize: '1.25rem' }}>Send an enquiry</h3>
                <p className="muted" style={{ margin: '6px 0 22px', fontSize: '.92rem' }}>
                  Fields marked * are required.
                </p>
                <div className="row2">
                  <div className="field">
                    <label>Full name *</label>
                    <input
                      className="input"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Company *</label>
                    <input
                      className="input"
                      required
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    />
                  </div>
                </div>
                <div className="row2">
                  <div className="field">
                    <label>Work e-mail *</label>
                    <input
                      type="email"
                      className="input"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Phone</label>
                    <input
                      className="input"
                      placeholder="+94 7X XXX XXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="row2">
                  <div className="field">
                    <label>Enquiry type *</label>
                    <select
                      className="select"
                      value={formData.enquiryType}
                      onChange={(e) => setFormData({ ...formData, enquiryType: e.target.value })}
                    >
                      <option>Request a demo</option>
                      <option>Onboarding a warehouse</option>
                      <option>Technical support</option>
                      <option>Billing &amp; accounts</option>
                      <option>Partnership</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Approx. SKUs</label>
                    <select
                      className="select"
                      value={formData.skus}
                      onChange={(e) => setFormData({ ...formData, skus: e.target.value })}
                    >
                      <option>Under 500</option>
                      <option>500 – 5,000</option>
                      <option>5,000 – 20,000</option>
                      <option>20,000+</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Message *</label>
                  <textarea
                    className="textarea"
                    required
                    placeholder="Tell us about your warehouse, locations and current process."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>
                <button className="btn primary" type="submit">
                  Submit enquiry <Icon name="arrow" />
                </button>
              </form>

              <div className="facility">
                <div data-reveal="right" style={{ '--d': 0 }}>
                  <div className="ico-tile"><Icon name="pin" /></div>
                  <div>
                    <b>Head office</b>
                    <small>Level 7, 120 Union Place, Colombo 02, Sri Lanka</small>
                  </div>
                </div>
                <div data-reveal="right" style={{ '--d': 1 }}>
                  <div className="ico-tile"><Icon name="phone" /></div>
                  <div>
                    <b>Sales &amp; support</b>
                    <small>
                      +94 11 234 5678<br />
                      24/7 critical line: +94 77 900 1122
                    </small>
                  </div>
                </div>
                <div data-reveal="right" style={{ '--d': 2 }}>
                  <div className="ico-tile"><Icon name="mail" /></div>
                  <div>
                    <b>E-mail</b>
                    <small>
                      sales@stockpulse.lk<br />
                      support@stockpulse.lk
                    </small>
                  </div>
                </div>
                <div data-reveal="right" style={{ '--d': 3 }}>
                  <div className="ico-tile"><Icon name="clock" /></div>
                  <div>
                    <b>Business hours</b>
                    <small>
                      Mon–Fri 08:30–17:30<br />
                      Sat 08:30–13:00 (IST)
                    </small>
                  </div>
                </div>
              </div>
            </div>

            <div className="sec-head" data-reveal style={{ margin: '56px 0 22px' }}>
              <span className="eyebrow">Support priorities</span>
              <h2 style={{ fontSize: '1.7rem' }}>How we respond</h2>
            </div>
            <div className="tbl-scroll" data-reveal="zoom">
              <table className="spec">
                <thead>
                  <tr>
                    <th>Priority</th>
                    <th>Example</th>
                    <th>First response</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span className="badge bad">Critical</span></td>
                    <td>Orders cannot be placed; stock updates failing</td>
                    <td>Within 1 hour, 24/7</td>
                  </tr>
                  <tr>
                    <td><span className="badge warn">High</span></td>
                    <td>Alert e-mails not delivered; user cannot sign in</td>
                    <td>Within 4 business hours</td>
                  </tr>
                  <tr>
                    <td><span className="badge info">Standard</span></td>
                    <td>Report request, configuration or how-to question</td>
                    <td>Next business day</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
      <FooterComponent />
    </>
  );
}
