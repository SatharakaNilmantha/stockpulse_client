import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import HeaderComponent from '../../Components/HeaderComponent/HeaderComponent';
import FooterComponent from '../../Components/FooterComponent/FooterComponent';
import Icon from '../../Components/IconComponent/Icon';
import AnimatedCounter from '../../Components/AnimatedCounterComponent/AnimatedCounter';
import { useScrollReveal } from '../../utils/useScrollReveal';
import './HomePage.css';

// Hero background — real warehouse photo
import heroBg from '../../Images/others/hero-warehouse.jpg';

// About Us showcase photo
import aboutImg from '../../Images/others/about-inventory.jpg';

// High-res preview screens
import managerScreen from '../../Images/others/manager_overview.png';
import adminScreen from '../../Images/others/admin_overview.png';
import buyerScreen from '../../Images/others/buyer_shop.png';

// Testimonials customer avatars
import avatar1 from '../../Images/testimonials/testimonials-1.jpg';
import avatar2 from '../../Images/testimonials/testimonials-2.jpg';
import avatar3 from '../../Images/testimonials/testimonials-3.jpg';
import avatar4 from '../../Images/testimonials/testimonials-4.jpg';
import avatar5 from '../../Images/testimonials/testimonials-5.jpg';

export default function HomePage() {
  useScrollReveal();

  const [activePreview, setActivePreview] = useState('manager');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: 'demo', message: '' });

  // -----------------------------------------------------------------
  // Customer Reviews Carousel (Auto-Looping One by One - Zero White Space)
  // -----------------------------------------------------------------
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [slideState, setSlideState] = useState('idle'); // 'idle' | 'sliding-next' | 'sliding-prev'
  const [isPaused, setIsPaused] = useState(false);

  const marqueeItems = [
    { icon: 'pulse', label: 'Real-time stock', color: '#10B981' },
    { icon: 'truck', label: 'Order tracking', color: '#3B82F6' },
    { icon: 'bell', label: 'Low-stock alerts', color: '#F59E0B' },
    { icon: 'shield', label: 'Role-based access', color: '#6366F1' },
    { icon: 'layers', label: 'Audit trail', color: '#06B6D4' },
    { icon: 'mail', label: 'Email notifications', color: '#EC4899' },
    { icon: 'lock', label: 'Secure sign-in', color: '#8B5CF6' },
    { icon: 'swap', label: 'Reserve & release', color: '#F97316' },
  ];

  const previewScreens = {
    manager: {
      img: managerScreen,
      title: 'Warehouse Manager Console · Live SKUs',
      badge: 'Manager Portal',
    },
    admin: {
      img: adminScreen,
      title: 'System Administration · Role Governance',
      badge: 'Admin Portal',
    },
    buyer: {
      img: buyerScreen,
      title: 'Trade Buyer Marketplace · Instant Reservation',
      badge: 'Buyer Portal',
    },
  };

  const testimonials = [
    {
      name: 'Kavinda Perera',
      title: 'Head of Operations · Lanka Metals & Hardware',
      avatar: avatar1,
      quote:
        'StockPulse completely eliminated our duplicate order reservation errors. Our warehouse team now reserves SKUs in under 2 seconds, and plant stock audits are 100% verified without paperwork.',
      rating: 5,
    },
    {
      name: 'Dilani Fernando',
      title: 'Plant Stores Manager · Colombo Packaging Ltd',
      avatar: avatar2,
      quote:
        'The automated low-stock e-mail alerts saved our production lines twice this month. We no longer run out of critical strapping or pallet wrap before reorders are confirmed.',
      rating: 5,
    },
    {
      name: 'Rohan Jayawardena',
      title: 'Logistics Director · Apex Electrical Supplies',
      avatar: avatar3,
      quote:
        'Having three role-dedicated portals means our trade buyers place bulk POs directly without seeing internal bin adjustments or cluttering our warehouse dispatch queue.',
      rating: 5,
    },
    {
      name: 'Anil Wickramasinghe',
      title: 'Procurement Specialist · Ceylon Fasteners Co.',
      avatar: avatar4,
      quote:
        'The full audit trail gives our ISO auditors exactly what they need in seconds. Every receipt, reservation, and dispatch movement is logged with zero ambiguity.',
      rating: 5,
    },
    {
      name: 'Nimal Samaraweera',
      title: 'Managing Wholesaler · Island Industrial Tools',
      avatar: avatar5,
      quote:
        'The transition to StockPulse took less than a week. The UI is exceptionally clear, fast, and responsive across all our warehouse tablets and office workstations.',
      rating: 5,
    },
  ];

  const nextReview = () => {
    if (slideState !== 'idle') return;
    setSlideState('sliding-next');
    setTimeout(() => {
      setActiveReviewIdx((prev) => (prev + 1) % testimonials.length);
      setSlideState('idle');
    }, 520);
  };

  const prevReview = () => {
    if (slideState !== 'idle') return;
    setSlideState('sliding-prev');
    setTimeout(() => {
      setActiveReviewIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length);
      setSlideState('idle');
    }, 520);
  };

  const goToReview = (targetIdx) => {
    if (slideState !== 'idle' || targetIdx === activeReviewIdx) return;
    setSlideState(targetIdx > activeReviewIdx ? 'sliding-next' : 'sliding-prev');
    setTimeout(() => {
      setActiveReviewIdx(targetIdx);
      setSlideState('idle');
    }, 520);
  };

  // Automatic one-by-one slide loop timer
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      nextReview();
    }, 3500);
    return () => clearInterval(interval);
  }, [isPaused, slideState]);

  // Exactly 5 cards are rendered in the conveyor buffer: 1 offscreen left, 3 in view, 1 offscreen right
  const displayedReviews = [
    testimonials[(activeReviewIdx - 1 + testimonials.length) % testimonials.length],
    testimonials[activeReviewIdx % testimonials.length],
    testimonials[(activeReviewIdx + 1) % testimonials.length],
    testimonials[(activeReviewIdx + 2) % testimonials.length],
    testimonials[(activeReviewIdx + 3) % testimonials.length],
  ];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.email) {
      setFormSubmitted(true);
      setTimeout(() => {
        setFormData({ name: '', email: '', subject: 'demo', message: '' });
      }, 3500);
    }
  };

  return (
    <>
      <HeaderComponent />
      <main>
        {/* ═══════════════════════════════════════════
            HERO SECTION (id="home")
            ═══════════════════════════════════════════ */}
        <section id="home" className="hero">
          {/* Real warehouse background image */}
          <div
            className="hero-bg-image"
            style={{ backgroundImage: `url(${heroBg})` }}
          />
          {/* Gradient overlay so text stays legible */}
          <div className="hero-bg-overlay" />
          {/* Soft ambient colour glow */}
          <div className="hero-ambient-bg" />

          <div className="container">
            {/* LEFT COLUMN — text content enters from different directions */}
            <div>
              <span className="pill hero-enter-top" style={{ '--hd': '0' }}>
                <b>New</b> Reorder-point alerts by e-mail
              </span>

              <h1 className="hero-enter-left" style={{ '--hd': '4' }}>
                Warehouse stock control <em>built for industry</em>.
              </h1>

              <p className="lead hero-enter-left" style={{ '--hd': '2' }}>
                StockPulse gives distributors, plant stores and wholesalers one controlled record of every SKU, bin movement and purchase order – with role-based portals for administrators, warehouse managers and trade buyers.
              </p>

              <div className="hero-cta hero-enter-bottom" style={{ '--hd': '3' }}>
                <Link to="/login#register" className="btn primary">
                  Start as a buyer <Icon name="arrow" />
                </Link>
                <a href="#about" className="btn ghost">
                  Explore platform
                </a>
              </div>

              {/* Stats: completely visible above fold */}
              <div className="stats hero-enter-bottom" style={{ '--hd': '4' }}>
                <div>
                  <AnimatedCounter as="b" end={99.9} decimals={1} suffix="%" duration={1400} />
                  <span>Stock accuracy</span>
                </div>
                <div>
                  <AnimatedCounter as="b" end={2} prefix="< " suffix="s" duration={1000} />
                  <span>Order reservation</span>
                </div>
                <div>
                  <AnimatedCounter as="b" end={3} duration={900} />
                  <span>Tailored portals</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN — app preview window */}
            <div className="hero-enter-right" style={{ '--hd': '2', position: 'relative' }}>
              <div className="hero-mock-window">
                <div
                  className="mock-top"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 18px',
                    background: 'var(--surface-2)',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#FF5F56' }}></i>
                    <i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#FFBD2E' }}></i>
                    <i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#27C93F' }}></i>
                  </div>
                  <span style={{ fontSize: '.76rem', color: 'var(--muted)', fontWeight: 600 }}>
                    {previewScreens[activePreview].title}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '.74rem', color: 'var(--ok)', fontWeight: 600 }}>
                    <i className="pulse" style={{ width: '8px', height: '8px' }}></i>
                    Live
                  </span>
                </div>

                {/* Tab switcher */}
                <div style={{ display: 'flex', background: 'var(--surface)', padding: '8px 14px', gap: '10px', borderBottom: '1px solid var(--border)' }}>
                  {['manager', 'admin', 'buyer'].map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setActivePreview(role)}
                      className={`btn sm ${activePreview === role ? 'primary' : 'ghost'}`}
                      style={{ padding: '6px 14px', fontSize: '.78rem', height: '30px' }}
                    >
                      {role === 'manager' ? 'Manager Console' : role === 'admin' ? 'Admin Panel' : 'Buyer Shop'}
                    </button>
                  ))}
                </div>

                {/* Screen preview */}
                <div key={activePreview} className="hero-screen-fade" style={{ position: 'relative', overflow: 'hidden' }}>
                  <img
                    src={previewScreens[activePreview].img}
                    alt={previewScreens[activePreview].title}
                    className="hero-screen-img"
                  />
                  <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.18)' }} />
                </div>
              </div>

              {/* Floating notification chips */}
              <div className="float-chip a">
                <div className="thumb"><Icon name="check" /></div>
                <div>
                  <b>Stock reserved</b>
                  <small>in 1.4 seconds</small>
                </div>
              </div>

              <div className="float-chip b">
                <div className="thumb"><Icon name="bell" /></div>
                <div>
                  <b>Low-stock alert</b>
                  <small>Email dispatched</small>
                </div>
              </div>

              <div className="float-chip c">
                <div className="thumb"><Icon name="cart" /></div>
                <div>
                  <b>PO-2026-0418</b>
                  <small>Confirmed · Rs. 48,500</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MARQUEE TRACK (Infinite continuous loop right to left) */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-content">
            {[0, 1].map((dup) => (
              <div key={dup} className="marquee-track" aria-hidden={dup === 1 || undefined}>
                {marqueeItems.map((item) => (
                  <span key={`${dup}-${item.label}`} className="marquee-item">
                    <span className="marquee-ico" style={{ '--mc': item.color }}>
                      <Icon name={item.icon} />
                    </span>
                    {item.label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            ABOUT US SHOWCASE SECTION (id="about")
            Title styled exactly like sec-head pattern
            ═══════════════════════════════════════════ */}
        <section id="about" className="alt" style={{ padding: '96px 0' }}>
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">About StockPulse</span>
              <h2>Eliminating blind spots across industrial supply</h2>
              <p>
                Built specifically for distributors, manufacturing plant stores, and trade wholesalers who cannot afford stockout surprises or mismatched bin counts.
              </p>
            </div>

            <div className="about-showcase-grid">
              {/* Left Column: Warehouse Showcase Image & Floating Badge */}
              <div className="about-image-wrapper" data-reveal="left">
                <img
                  src={aboutImg}
                  alt="StockPulse Industrial Warehouse Stock Management"
                  className="about-main-img"
                />
                <div className="about-floating-badge">
                  <div className="badge-icon">
                    <Icon name="shield" />
                  </div>
                  <div className="badge-text">
                    <b>ISO 9001 Aligned</b>
                    <small>Standardized audit workflows</small>
                  </div>
                </div>
              </div>

              {/* Right Column: Mission Story & Feature Highlights */}
              <div>
                <div data-reveal="right" style={{ '--d': 0 }}>
                  <h3 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text)', marginBottom: '14px', letterSpacing: '-0.01em' }}>
                    A unified platform replacing fragmented spreadsheets and guesswork.
                  </h3>
                  <p style={{ color: 'var(--muted)', fontSize: '1rem', lineHeight: '1.65', marginBottom: '24px' }}>
                    StockPulse bridges the gap between commercial trade buyers and operational warehouse floors. When a buyer submits a purchase order, items are instantly reserved, bin locations are locked, and automated threshold alerts trigger before safety stock is breached.
                  </p>
                </div>

                <div className="about-feature-list">
                  <div className="about-feature-item" data-reveal="right" style={{ '--d': 1 }}>
                    <div className="about-feature-icon">
                      <Icon name="layers" />
                    </div>
                    <div className="about-feature-text">
                      <h4>Precision SKU &amp; Bin Allocation</h4>
                      <p>Full multi-bin tracking across warehouse bays with automated location mapping.</p>
                    </div>
                  </div>

                  <div className="about-feature-item" data-reveal="right" style={{ '--d': 2 }}>
                    <div className="about-feature-icon">
                      <Icon name="zap" />
                    </div>
                    <div className="about-feature-text">
                      <h4>Sub-Second Reservation Engine</h4>
                      <p>Locks inventory upon order submission so multiple buyers never claim the same stock.</p>
                    </div>
                  </div>

                  <div className="about-feature-item" data-reveal="right" style={{ '--d': 3 }}>
                    <div className="about-feature-icon">
                      <Icon name="check" />
                    </div>
                    <div className="about-feature-text">
                      <h4>Immutable Movement Audit Trail</h4>
                      <p>Every IN, OUT, RESERVE, and ADJUST transaction is permanently stamped with timestamp and user ID.</p>
                    </div>
                  </div>
                </div>

                <div data-reveal style={{ display: 'flex', gap: '14px', marginTop: '28px', '--d': 4 }}>
                  <Link to="/about" className="btn primary sm">
                    Company profile <Icon name="arrow" />
                  </Link>
                  <a href="#services" className="btn ghost sm">
                    View services
                  </a>
                </div>
              </div>
            </div>

            {/* Operational Stats Band */}
            <div className="band" data-reveal="zoom" style={{ marginTop: '56px' }}>
              <div>
                <AnimatedCounter as="b" end={48920} suffix="+" duration={1800} />
                <span>SKU Units Tracked</span>
              </div>
              <div>
                <AnimatedCounter as="b" end={99.9} decimals={1} suffix="%" duration={1600} />
                <span>Inventory Accuracy</span>
              </div>
              <div>
                <AnimatedCounter as="b" end={3904} suffix="+" duration={1700} />
                <span>Fulfilled Purchase Orders</span>
              </div>
              <div>
                <AnimatedCounter as="b" end={1248} suffix="+" duration={1500} />
                <span>Verified Trade Accounts</span>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            SERVICES SECTION (id="services")
            Title styled exactly like sec-head pattern
            ═══════════════════════════════════════════ */}
        <section id="services" style={{ padding: '96px 0' }}>
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">Our core services</span>
              <h2>End-to-end inventory &amp; supply solutions</h2>
              <p>
                From automated reorder triggers to multi-tier trade buyer procurement, every service is engineered for zero downtime.
              </p>
            </div>

            {/* 6 Core Service Cards */}
            <div className="services-grid">
              <div className="service-card" data-reveal style={{ '--d': 0 }}>
                <div className="service-icon"><Icon name="box" /></div>
                <h3>Real-Time SKU &amp; Bin Tracking</h3>
                <p>Live visibility across warehouse locations, aisle allocations, and batch numbers with instant inventory re-counts.</p>
                <span className="service-badge">Floor Operations</span>
              </div>

              <div className="service-card" data-reveal style={{ '--d': 1 }}>
                <div className="service-icon"><Icon name="bell" /></div>
                <h3>Automated Reorder Alerts</h3>
                <p>Threshold-based triggers that automatically dispatch emails to warehouse managers before critical inventory depletes.</p>
                <span className="service-badge">Stock Protection</span>
              </div>

              <div className="service-card" data-reveal style={{ '--d': 2 }}>
                <div className="service-icon"><Icon name="cart" /></div>
                <h3>Trade Buyer Procurement Shop</h3>
                <p>Self-service wholesale portal enabling registered contractors and buyers to check stock and place reserved orders in seconds.</p>
                <span className="service-badge">B2B Commerce</span>
              </div>

              <div className="service-card" data-reveal style={{ '--d': 3 }}>
                <div className="service-icon"><Icon name="truck" /></div>
                <h3>Dispatch &amp; Delivery Tracking</h3>
                <p>Track order lifecycles through pending, confirmed, dispatched, and delivered milestones with goods receipt logs.</p>
                <span className="service-badge">Logistics</span>
              </div>

              <div className="service-card" data-reveal style={{ '--d': 4 }}>
                <div className="service-icon"><Icon name="layers" /></div>
                <h3>Complete Audit Trail</h3>
                <p>Compliant logging of every manual adjustment, supplier receipt, buyer reservation, and shipment for audit readiness.</p>
                <span className="service-badge">Compliance</span>
              </div>

              <div className="service-card" data-reveal style={{ '--d': 5 }}>
                <div className="service-icon"><Icon name="shield" /></div>
                <h3>Enterprise Role Governance</h3>
                <p>Granular access control ensuring administrators, managers, and trade buyers operate strictly inside authorized zones.</p>
                <span className="service-badge">Security</span>
              </div>
            </div>

            {/* ───────────────────────────────────────────
                CUSTOMER REVIEWS / TESTIMONIALS (AUTO-LOOPING ONE BY ONE)
                Title styled with sec-head pattern
                ─────────────────────────────────────────── */}
            <div
              className="reviews-section-wrapper"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="sec-head" data-reveal style={{ marginBottom: '32px' }}>
                <span className="eyebrow">Client reviews &amp; testimonials</span>
                <h2>Trusted by operations directors &amp; wholesalers</h2>
                <p>
                  Read how leading industrial distributors keep their supply chain running smoothly with StockPulse.
                </p>
              </div>

              {/* Viewport & Auto-Looping Track */}
              <div className="reviews-carousel-viewport" data-reveal="zoom" style={{ '--d': 1 }}>
                <div className={`reviews-carousel-track ${slideState}`}>
                  {displayedReviews.map((item, index) => (
                    <div key={index} className="review-card">
                      <div>
                        <div className="review-rating">
                          {[...Array(item.rating)].map((_, i) => (
                            <Icon key={i} name="star" />
                          ))}
                        </div>
                        <p className="review-quote">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      </div>
                      <div className="review-client">
                        <img src={item.avatar} alt={item.name} className="review-avatar" />
                        <div className="review-client-info">
                          <h4>{item.name}</h4>
                          <p>{item.title}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Controls: Indicators + Prev/Next buttons */}
              <div className="reviews-controls" data-reveal style={{ '--d': 2 }}>
                <div className="reviews-dots">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Go to slide ${i + 1}`}
                      className={`review-dot ${(activeReviewIdx % testimonials.length) === i ? 'active' : ''}`}
                      onClick={() => goToReview(i)}
                    />
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={prevReview}
                    className="btn ghost sm"
                    aria-label="Previous review"
                  >
                    &larr; Prev
                  </button>
                  <button
                    type="button"
                    onClick={nextReview}
                    className="btn ghost sm"
                    aria-label="Next review"
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            3 ROLE PORTALS
            Title styled with sec-head pattern (matching user screenshot)
            ═══════════════════════════════════════════ */}
        <section className="alt" style={{ padding: '96px 0' }}>
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">One platform, three portals</span>
              <h2>Every role gets the interface it needs</h2>
              <p>Nobody sees clutter they can't use. Each portal is designed around the daily job of the person using it.</p>
            </div>
            <div className="grid g3">
              <article className="card hover" data-reveal style={{ '--d': 0 }}>
                <div className="ico-tile"><Icon name="shield" /></div>
                <h3>Admin Portal</h3>
                <p>Manage users, roles and access. Watch system health and review every notification sent.</p>
                <Link to="/admin" className="btn ghost sm" style={{ marginTop: '20px' }}>
                  View admin panel <Icon name="arrow" />
                </Link>
              </article>
              <article className="card hover" data-reveal style={{ '--d': 1 }}>
                <div className="ico-tile"><Icon name="box" /></div>
                <h3>Manager Console</h3>
                <p>Add products, adjust stock, process orders and respond to low-stock alerts before they hurt sales.</p>
                <Link to="/manager" className="btn ghost sm" style={{ marginTop: '20px' }}>
                  View manager console <Icon name="arrow" />
                </Link>
              </article>
              <article className="card hover" data-reveal style={{ '--d': 2 }}>
                <div className="ico-tile"><Icon name="cart" /></div>
                <h3>Buyer Shop</h3>
                <p>Browse live availability, place orders in seconds and track delivery from confirmation to doorstep.</p>
                <Link to="/buyer" className="btn ghost sm" style={{ marginTop: '20px' }}>
                  View buyer shop <Icon name="arrow" />
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            BENTO: WHY STOCKPULSE
            Title styled with sec-head pattern
            ═══════════════════════════════════════════ */}
        <section style={{ padding: '96px 0' }}>
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">Why StockPulse</span>
              <h2>Built for accuracy and speed</h2>
              <p>The details that keep a warehouse honest.</p>
            </div>
            <div className="bento">
              <div className="card hover b-a" data-reveal="left" style={{ '--d': 0 }}>
                <div>
                  <div className="ico-tile"><Icon name="zap" /></div>
                  <h3>Instant reservation</h3>
                  <p>Stock is reserved the moment an order is placed, so two buyers never get the same last item.</p>
                </div>
                <div className="mini-bars">
                  <i style={{ height: '35%' }}></i>
                  <i style={{ height: '60%' }}></i>
                  <i style={{ height: '45%' }}></i>
                  <i style={{ height: '80%' }}></i>
                  <i style={{ height: '55%' }}></i>
                  <i style={{ height: '95%' }}></i>
                  <i style={{ height: '70%' }}></i>
                  <i style={{ height: '85%' }}></i>
                </div>
              </div>
              <div className="card hover b-b" data-reveal="right" style={{ '--d': 1 }}>
                <div>
                  <div className="ico-tile"><Icon name="bell" /></div>
                  <h3>Smart alerts</h3>
                  <p>Email notifications for low stock, order updates and failed deliveries, with one-click retry.</p>
                </div>
                <div className="list" style={{ marginTop: '20px' }}>
                  <div className="li">
                    <div className="thumb"><Icon name="alert" /></div>
                    <div className="grow">
                      <b>Thermal Label Roll</b>
                      <small>3 left · threshold 20</small>
                    </div>
                    <span className="badge bad">Critical</span>
                  </div>
                </div>
              </div>
              <div className="card hover b-c" data-reveal style={{ '--d': 2 }}>
                <div className="ico-tile"><Icon name="layers" /></div>
                <h3>Full audit trail</h3>
                <p>Every IN, OUT, RESERVE and ADJUST movement is logged.</p>
              </div>
              <div className="card hover b-d" data-reveal style={{ '--d': 3 }}>
                <div className="ico-tile"><Icon name="lock" /></div>
                <h3>Role-based security</h3>
                <p>Token authentication and strict permissions per role.</p>
              </div>
              <div className="card hover b-e" data-reveal style={{ '--d': 4 }}>
                <div className="ico-tile"><Icon name="truck" /></div>
                <h3>Order tracking</h3>
                <p>Pending to delivered, visible to buyers and managers.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            HOW IT WORKS
            Title styled with sec-head pattern
            ═══════════════════════════════════════════ */}
        <section className="alt" style={{ padding: '96px 0' }}>
          <div className="container">
            <div className="grid g2" style={{ alignItems: 'center', gap: '64px' }}>
              <div>
                <div className="sec-head" data-reveal style={{ marginBottom: '32px' }}>
                  <span className="eyebrow">How it works</span>
                  <h2 style={{ fontSize: 'clamp(1.95rem,3.8vw,2.8rem)', margin: '14px 0 14px' }}>
                    From shelf to doorstep in four steps
                  </h2>
                  <p>The streamlined lifecycle from inventory entry to final customer delivery.</p>
                </div>
                <div className="steps">
                  <div className="step" data-reveal="left" style={{ '--d': 0 }}>
                    <h3>Managers add stock</h3>
                    <p>Create products, set prices and low-stock thresholds, upload images.</p>
                  </div>
                  <div className="step" data-reveal="left" style={{ '--d': 1 }}>
                    <h3>Buyers place orders</h3>
                    <p>Live availability, simple cart and one-page checkout.</p>
                  </div>
                  <div className="step" data-reveal="left" style={{ '--d': 2 }}>
                    <h3>Stock is reserved &amp; confirmed</h3>
                    <p>Inventory updates automatically; managers confirm and ship.</p>
                  </div>
                  <div className="step" data-reveal="left" style={{ '--d': 3 }}>
                    <h3>Everyone is notified</h3>
                    <p>Buyers and managers get emails at each important step.</p>
                  </div>
                </div>
              </div>

              <div className="panel" data-reveal="right">
                <h3>Today at a glance</h3>
                <p className="sub">Typical warehouse activity</p>
                <div className="list">
                  <div className="li">
                    <div className="thumb"><Icon name="cart" /></div>
                    <div className="grow">
                      <b>New PO · PO-2026-0418</b>
                      <small>Perera Hardware · 3 lines</small>
                    </div>
                    <span className="badge warn">Pending</span>
                  </div>
                  <div className="li">
                    <div className="thumb"><Icon name="alert" /></div>
                    <div className="grow">
                      <b>Below reorder point · EL-CB-0117</b>
                      <small>8 coils on hand (reorder at 10)</small>
                    </div>
                    <span className="badge bad">Restock</span>
                  </div>
                  <div className="li">
                    <div className="thumb"><Icon name="truck" /></div>
                    <div className="grow">
                      <b>Dispatched · PO-2026-0415</b>
                      <small>Dispatched 10:42 AM</small>
                    </div>
                    <span className="badge info">Shipped</span>
                  </div>
                  <div className="li">
                    <div className="thumb"><Icon name="check" /></div>
                    <div className="grow">
                      <b>Delivered · PO-2026-0409</b>
                      <small>Goods receipt signed</small>
                    </div>
                    <span className="badge ok">Delivered</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            CONTACT US SECTION (id="contact")
            Title styled with sec-head pattern
            ═══════════════════════════════════════════ */}
        <section id="contact" style={{ padding: '96px 0' }}>
          <div className="container">
            <div className="sec-head" data-reveal>
              <span className="eyebrow">Get in touch</span>
              <h2>Connect with our warehouse operations team</h2>
              <p>
                Whether you need technical support, an enterprise demo, or tailored deployment across your facilities, our specialists are ready to help.
              </p>
            </div>

            <div className="contact-grid">
              {/* Left Column: Direct Info Cards & Map */}
              <div className="contact-info-panel">
                <div className="contact-tile" data-reveal="left" style={{ '--d': 0 }}>
                  <div className="contact-icon">
                    <Icon name="pin" />
                  </div>
                  <div className="contact-tile-text">
                    <h4>Logistics Headquarters</h4>
                    <p>No. 45 Kew Road, Slave Island, Colombo 02, Sri Lanka</p>
                  </div>
                </div>

                <div className="contact-tile" data-reveal="left" style={{ '--d': 1 }}>
                  <div className="contact-icon">
                    <Icon name="phone" />
                  </div>
                  <div className="contact-tile-text">
                    <h4>Direct Operations Hotline</h4>
                    <a href="tel:+94112345678">+94 11 234 5678</a>
                    <p><small style={{ color: 'var(--muted)' }}>Available 24/7 for urgent dispatch alerts</small></p>
                  </div>
                </div>

                <div className="contact-tile" data-reveal="left" style={{ '--d': 2 }}>
                  <div className="contact-icon">
                    <Icon name="mail" />
                  </div>
                  <div className="contact-tile-text">
                    <h4>Email Inquiries</h4>
                    <a href="mailto:support@stockpulse.lk">support@stockpulse.lk</a>
                    <p><small style={{ color: 'var(--muted)' }}>Response within 2 hours during shift hours</small></p>
                  </div>
                </div>

                <div className="contact-tile" data-reveal="left" style={{ '--d': 3 }}>
                  <div className="contact-icon">
                    <Icon name="clock" />
                  </div>
                  <div className="contact-tile-text">
                    <h4>Operating Shifts</h4>
                    <p>Monday – Saturday: 07:30 – 18:30 · Sunday: Emergency On-Call</p>
                  </div>
                </div>

                {/* Embedded Map */}
                <div className="contact-map-wrapper" data-reveal="zoom" style={{ '--d': 4 }}>
                  <iframe
                    title="StockPulse Colombo Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.7884102941557!2d79.85194451477283!3d6.927078994995007!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae25923b7e7161b%3A0xb35a8df397b9ec59!2sColombo!5e0!3m2!1sen!2slk!4v1680000000000!5m2!1sen!2slk"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen={false}
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Right Column: Contact & Demo Request Form */}
              <div className="contact-form-panel" data-reveal="right" style={{ '--d': 1 }}>
                <h3>Send Us an Operations Inquiry</h3>
                <p>Fill out the form below and an industrial solutions engineer will respond promptly.</p>

                {formSubmitted ? (
                  <div
                    style={{
                      padding: '24px',
                      borderRadius: '12px',
                      background: 'color-mix(in srgb, var(--ok) 12%, transparent)',
                      border: '1px solid var(--ok)',
                      textAlign: 'center',
                    }}
                  >
                    <Icon name="check" size={32} style={{ color: 'var(--ok)', marginBottom: '8px' }} />
                    <h4 style={{ color: 'var(--text)', margin: '0 0 6px' }}>Inquiry Submitted Successfully</h4>
                    <p style={{ color: 'var(--muted)', fontSize: '.9rem', margin: 0 }}>
                      Thank you! Our operations desk has received your request and will follow up shortly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit}>
                    <div className="form-group-row">
                      <div className="form-group">
                        <label htmlFor="name">Your Name</label>
                        <input
                          id="name"
                          type="text"
                          required
                          placeholder="e.g. Sahan Wickramasinghe"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="email">Company Email</label>
                        <input
                          id="email"
                          type="email"
                          required
                          placeholder="e.g. sahan@company.lk"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="subject">Inquiry Type</label>
                      <select
                        id="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      >
                        <option value="demo">Schedule an On-site Demonstration</option>
                        <option value="quote">Enterprise Pricing &amp; SKU Licensing</option>
                        <option value="integration">ERP / Barcode Scanner Integration</option>
                        <option value="support">Active Account Technical Support</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="message">Message / Facility Requirements</label>
                      <textarea
                        id="message"
                        rows="4"
                        placeholder="Tell us about your warehouse size, SKU count, or trade requirements..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      />
                    </div>

                    <button type="submit" className="btn primary" style={{ width: '100%', marginTop: '12px' }}>
                      Submit Inquiry <Icon name="arrow" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            CTA BAND
            ═══════════════════════════════════════════ */}
        <section style={{ padding: '40px 0 96px' }}>
          <div className="container">
            <div className="cta-band" data-reveal="zoom">
              <h2>Ready to run a tighter warehouse?</h2>
              <p>Create your free buyer account today, or talk to us about a manager setup for your team.</p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/login#register" className="btn primary">
                  Create account <Icon name="arrow" />
                </Link>
                <a href="#contact" className="btn ghost">
                  Talk to us
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <FooterComponent />
    </>
  );
}
