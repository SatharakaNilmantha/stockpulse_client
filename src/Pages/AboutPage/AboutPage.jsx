import React from 'react';
import HeaderComponent from '../../Components/HeaderComponent/HeaderComponent';
import FooterComponent from '../../Components/FooterComponent/FooterComponent';
import Icon from '../../Components/IconComponent/Icon';
import AnimatedCounter from '../../Components/AnimatedCounterComponent/AnimatedCounter';
import { useScrollReveal } from '../../utils/useScrollReveal';

export default function AboutPage() {
  useScrollReveal();
  return (
    <>
      <HeaderComponent />
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="eyebrow rise">About us</span>
            <h1 className="rise" style={{ '--d': 1 }}>
              Accurate stock. Accountable operations.
            </h1>
            <p className="rise" style={{ '--d': 2 }}>
              StockPulse is an inventory and order management platform for warehouses, distributors and plant stores in Sri Lanka and the region.
            </p>
          </div>
        </section>

        <section>
          <div className="container">
            <div className="facts" data-reveal="zoom">
              <div>
                <AnimatedCounter as="b" end={48920} duration={1800} />
                <span>Units under management</span>
              </div>
              <div>
                <AnimatedCounter as="b" end={1284} duration={1500} />
                <span>Active SKUs</span>
              </div>
              <div>
                <AnimatedCounter as="b" end={3904} duration={1700} />
                <span>Purchase orders processed</span>
              </div>
              <div>
                <AnimatedCounter as="b" end={99.9} decimals={1} suffix="%" duration={1600} />
                <span>Inventory record accuracy</span>
              </div>
            </div>
          </div>
        </section>

        <section className="alt">
          <div className="container">
            <div className="grid g2" style={{ gap: '56px', alignItems: 'start' }}>
              <div className="sec-head" data-reveal style={{ marginBottom: 0 }}>
                <span className="eyebrow">Our mission</span>
                <h2 style={{ fontSize: 'clamp(1.8rem,3.4vw,2.5rem)', margin: '14px 0 16px' }}>
                  Replace spreadsheets and guesswork with a controlled stock record
                </h2>
                <p className="muted" style={{ marginBottom: '14px' }}>
                  Many warehouses still track stock in spreadsheets and phone calls, which leads to overselling, missed reorders and no trail when counts disagree. StockPulse reserves stock at order time, logs every movement against a user and alerts managers before a line runs out.
                </p>
              </div>
              <div className="facility">
                <div data-reveal="right" style={{ '--d': 0 }}>
                  <div className="ico-tile"><Icon name="lock" /></div>
                  <div>
                    <b>Control</b>
                    <small>Role-based access and a full audit trail on every stock change.</small>
                  </div>
                </div>
                <div data-reveal="right" style={{ '--d': 1 }}>
                  <div className="ico-tile"><Icon name="layers" /></div>
                  <div>
                    <b>Accuracy</b>
                    <small>Reserved vs available quantities kept separate, so promised stock is never double-sold.</small>
                  </div>
                </div>
                <div data-reveal="right" style={{ '--d': 2 }}>
                  <div className="ico-tile"><Icon name="zap" /></div>
                  <div>
                    <b>Responsiveness</b>
                    <small>Event-driven alerts reach managers and buyers within a minute.</small>
                  </div>
                </div>
                <div data-reveal="right" style={{ '--d': 3 }}>
                  <div className="ico-tile"><Icon name="server" /></div>
                  <div>
                    <b>Reliability</b>
                    <small>Independent services for users, inventory, orders and notifications, so one fault does not stop the warehouse.</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">Platform architecture</span>
              <h2>Built as independent, scalable services</h2>
            </div>
            <div className="tbl-scroll" data-reveal="zoom">
              <table className="spec">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Responsibility</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>API Gateway</b></td>
                    <td>Single secure entry point; validates tokens and routes requests</td>
                  </tr>
                  <tr>
                    <td><b>User Service</b></td>
                    <td>Registration, authentication, roles and account status</td>
                  </tr>
                  <tr>
                    <td><b>Inventory Service</b></td>
                    <td>Products, categories, images, quantities and stock movements</td>
                  </tr>
                  <tr>
                    <td><b>Order Service</b></td>
                    <td>Purchase orders, stock reservation and order lifecycle</td>
                  </tr>
                  <tr>
                    <td><b>Notification Service</b></td>
                    <td>E-mail alerts, delivery logs and retry handling</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="alt">
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">Milestones</span>
              <h2>How the platform has developed</h2>
            </div>
            <div className="tline">
              <div className="tl-i" data-reveal="left" style={{ '--d': 0 }}>
                <b className="yr">2024</b>
                <h3>Core inventory service</h3>
                <p>SKU master, categories and auditable stock movements released.</p>
              </div>
              <div className="tl-i" data-reveal="right" style={{ '--d': 1 }}>
                <b className="yr">2025</b>
                <h3>Order management and reservation</h3>
                <p>Purchase orders with automatic stock reservation and status tracking.</p>
              </div>
              <div className="tl-i" data-reveal="left" style={{ '--d': 2 }}>
                <b className="yr">2026</b>
                <h3>Alerts and role portals</h3>
                <p>Reorder-point e-mail alerts plus dedicated admin, manager and buyer portals.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <FooterComponent />
    </>
  );
}
