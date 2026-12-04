import React from 'react';
import { Link } from 'react-router-dom';
import HeaderComponent from '../../Components/HeaderComponent/HeaderComponent';
import FooterComponent from '../../Components/FooterComponent/FooterComponent';
import Icon from '../../Components/IconComponent/Icon';
import { useScrollReveal } from '../../utils/useScrollReveal';

export default function ServicesPage() {
  useScrollReveal();
  return (
    <>
      <HeaderComponent />
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="eyebrow rise">Services</span>
            <h1 className="rise" style={{ '--d': 1 }}>
              Inventory and order services for industrial operations
            </h1>
            <p className="rise" style={{ '--d': 2 }}>
              From goods receipt to dispatch, StockPulse covers the controls a warehouse needs: accurate SKU records, reserved stock, audited movements and automatic alerts.
            </p>
          </div>
        </section>

        <section>
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">Capabilities</span>
              <h2>Six modules covering every warehouse workflow</h2>
            </div>
            <div className="grid g3">
              <article className="card hover" data-reveal style={{ '--d': 0 }}>
                <div className="ico-tile"><Icon name="box" /></div>
                <h3>Product &amp; SKU master</h3>
                <p>Maintain item codes, descriptions, categories, unit prices, product images and reorder thresholds in one catalogue.</p>
                <ul className="check-list">
                  <li>Unique SKU enforcement</li>
                  <li>Category hierarchy</li>
                  <li>Active / discontinued status</li>
                </ul>
              </article>
              <article className="card hover" data-reveal style={{ '--d': 1 }}>
                <div className="ico-tile"><Icon name="swap" /></div>
                <h3>Stock movement control</h3>
                <p>Every IN, OUT, RESERVE and ADJUST movement is recorded with user, time and reason, giving a complete audit trail.</p>
                <ul className="check-list">
                  <li>Goods receipt (IN)</li>
                  <li>Cycle-count adjustments</li>
                  <li>Damage &amp; write-off reasons</li>
                </ul>
              </article>
              <article className="card hover" data-reveal style={{ '--d': 2 }}>
                <div className="ico-tile"><Icon name="cart" /></div>
                <h3>Purchase order processing</h3>
                <p>Buyers order against live availability. Stock is reserved at order time, then released, confirmed or shipped by the warehouse.</p>
                <ul className="check-list">
                  <li>Reservation on order</li>
                  <li>Confirm / ship / cancel</li>
                  <li>Status visible to buyer</li>
                </ul>
              </article>
              <article className="card hover" data-reveal style={{ '--d': 3 }}>
                <div className="ico-tile"><Icon name="bell" /></div>
                <h3>Alerts &amp; notifications</h3>
                <p>E-mail alerts for reorder-point breaches, new orders and status changes, with delivery logs and retry for failures.</p>
                <ul className="check-list">
                  <li>Low-stock threshold per SKU</li>
                  <li>Order status e-mails</li>
                  <li>Failed-delivery retry</li>
                </ul>
              </article>
              <article className="card hover" data-reveal style={{ '--d': 4 }}>
                <div className="ico-tile"><Icon name="shield" /></div>
                <h3>User &amp; access management</h3>
                <p>Administrators create accounts, assign roles and review activity. Each role only sees the tools it needs.</p>
                <ul className="check-list">
                  <li>ADMIN / MANAGER / BUYER roles</li>
                  <li>Token-based sign-in</li>
                  <li>Account enable / disable</li>
                </ul>
              </article>
              <article className="card hover" data-reveal style={{ '--d': 5 }}>
                <div className="ico-tile"><Icon name="chart" /></div>
                <h3>Reporting &amp; visibility</h3>
                <p>Dashboards show stock value, low-stock lines, order throughput and movement history for daily decisions.</p>
                <ul className="check-list">
                  <li>Stock on hand vs reserved</li>
                  <li>Order status breakdown</li>
                  <li>Movement history by SKU</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="alt">
          <div className="container">
            <div className="grid g2" style={{ gap: '56px', alignItems: 'start' }}>
              <div>
                <div className="sec-head" data-reveal style={{ marginBottom: 0 }}>
                  <span className="eyebrow">Role portals</span>
                  <h2 style={{ fontSize: 'clamp(1.8rem,3.4vw,2.5rem)', margin: '14px 0 14px' }}>
                    Three portals, one source of truth
                  </h2>
                  <p className="muted">Each portal is built around the daily tasks of that role, over the same live inventory.</p>
                </div>
                <div className="facility" style={{ marginTop: '26px' }}>
                  <div data-reveal="left" style={{ '--d': 0 }}>
                    <div className="ico-tile"><Icon name="shield" /></div>
                    <div>
                      <b>Administrator</b>
                      <small>User accounts, roles, notification logs, service health.</small>
                    </div>
                  </div>
                  <div data-reveal="left" style={{ '--d': 1 }}>
                    <div className="ico-tile"><Icon name="box" /></div>
                    <div>
                      <b>Warehouse manager</b>
                      <small>Products, categories, stock movements, orders and alerts.</small>
                    </div>
                  </div>
                  <div data-reveal="left" style={{ '--d': 2 }}>
                    <div className="ico-tile"><Icon name="cart" /></div>
                    <div>
                      <b>Trade buyer</b>
                      <small>Catalogue, cart, order history, delivery tracking, profile.</small>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="sec-head" data-reveal style={{ marginBottom: '22px' }}>
                  <span className="eyebrow">Service levels</span>
                  <h2 style={{ fontSize: 'clamp(1.8rem,3.4vw,2.5rem)', margin: '14px 0 0' }}>
                    What you can rely on
                  </h2>
                </div>
                <div className="tbl-scroll" data-reveal="right" style={{ '--d': 1 }}>
                  <table className="spec">
                    <thead>
                      <tr>
                        <th>Commitment</th>
                        <th>Target</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Platform availability</td>
                        <td><b>99.9%</b> monthly</td>
                      </tr>
                      <tr>
                        <td>Stock reservation on order</td>
                        <td>&lt; 2 seconds</td>
                      </tr>
                      <tr>
                        <td>Low-stock e-mail dispatch</td>
                        <td>&lt; 60 seconds</td>
                      </tr>
                      <tr>
                        <td>Support response (critical)</td>
                        <td>1 hour, 24/7</td>
                      </tr>
                      <tr>
                        <td>Support response (standard)</td>
                        <td>Next business day</td>
                      </tr>
                      <tr>
                        <td>Data backup</td>
                        <td>Daily, 30-day retention</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="container">
            <div className="cta-band" data-reveal="zoom">
              <h2>Need a walkthrough for your warehouse?</h2>
              <p>Our team will map your SKUs, locations and approval flow to StockPulse.</p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/contact" className="btn primary">
                  Request a demo <Icon name="arrow" />
                </Link>
                <Link to="/login" className="btn ghost">
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <FooterComponent />
    </>
  );
}
