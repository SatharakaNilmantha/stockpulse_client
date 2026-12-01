import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../IconComponent/Icon';
import './FooterComponent.css';

export default function FooterComponent() {
  return (
    <footer>
      <div className="container">
        <div className="foot">
          <div>
            <Link to="/" className="logo">
              <span className="logo-mark">
                <Icon name="pulse" />
              </span>
              StockPulse
            </Link>
            <p className="muted" style={{ marginTop: '14px', maxWidth: '300px', fontSize: '.93rem' }}>
              Real-time inventory and order management for teams that sell, ship and restock every day.
            </p>
          </div>
          <div>
            <h4>Company</h4>
            <Link to="/about">About Us</Link>
            <Link to="/services">Services</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/styleguide">Style guide</Link>
          </div>
          <div>
            <h4>Portals</h4>
            <Link to="/buyer">Buyer shop</Link>
            <Link to="/manager">Manager console</Link>
            <Link to="/admin">Admin panel</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <a href="mailto:hello@stockpulse.lk">hello@stockpulse.lk</a>
            <a href="tel:+94112345678">+94 11 234 5678</a>
            <Link to="/contact">Colombo, Sri Lanka</Link>
          </div>
        </div>
        <div className="copy">
          <span>© 2026 StockPulse. All rights reserved.</span>
          <span>Support: +94 11 234 5678 · support@stockpulse.lk</span>
        </div>
      </div>
    </footer>
  );
}
