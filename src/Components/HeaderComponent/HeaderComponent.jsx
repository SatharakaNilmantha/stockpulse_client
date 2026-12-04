import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../IconComponent/Icon';
import BrandLogo from '../BrandLogoComponent/BrandLogo';
import ThemeToggle from '../ThemeToggleComponent/ThemeToggle';
import { useTheme } from '../../Context/ThemeContext';
import './HeaderComponent.css';

export default function HeaderComponent() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const location = useLocation();
  const navigate = useNavigate();
  const { logo } = useTheme();
  const navLinksRef = useRef(null);

  // Toggle body class so only public pages with HeaderComponent reserve top offset
  useEffect(() => {
    document.body.classList.add('has-site-header');
    return () => {
      document.body.classList.remove('has-site-header');
    };
  }, []);

  // Close mobile menu on route change, Escape key, or resize to desktop
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 860) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Handle scroll progress and header compactness
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.pageYOffset || document.documentElement.scrollTop || window.scrollY || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? currentY / docHeight : 0;
      setScrollProgress(Math.min(1, Math.max(0, progress)));
      setScrolled(currentY > 20);

      // On home page, detect which section is active via ScrollSpy
      if (location.pathname === '/') {
        const sections = ['home', 'about', 'services', 'contact'];
        const scrollPosition = currentY + 160; // offset for fixed header

        let currentActive = 'home';
        for (const sectionId of sections) {
          const el = document.getElementById(sectionId);
          if (el) {
            const top = el.offsetTop;
            const height = el.offsetHeight;
            if (scrollPosition >= top && scrollPosition < top + height) {
              currentActive = sectionId;
              break;
            } else if (scrollPosition >= top) {
              currentActive = sectionId;
            }
          }
        }
        setActiveSection(currentActive);
      } else {
        if (location.pathname.startsWith('/about')) setActiveSection('about');
        else if (location.pathname.startsWith('/services')) setActiveSection('services');
        else if (location.pathname.startsWith('/contact')) setActiveSection('contact');
        else if (location.pathname.startsWith('/styleguide')) setActiveSection('styleguide');
        else setActiveSection('');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // Update sliding underline position whenever activeSection or window changes
  useEffect(() => {
    const updateIndicator = () => {
      if (!navLinksRef.current) return;
      const activeEl = navLinksRef.current.querySelector(`[data-nav="${activeSection}"]`);
      if (activeEl) {
        setIndicatorStyle({
          left: activeEl.offsetLeft + 14,
          width: Math.max(20, activeEl.offsetWidth - 28),
          opacity: 1,
        });
      } else {
        setIndicatorStyle(prev => ({ ...prev, opacity: 0 }));
      }
    };

    const timeout = setTimeout(updateIndicator, 50);
    window.addEventListener('resize', updateIndicator);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeSection, location.pathname]);

  // Handle hash scroll after navigating to / from another page
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, [location.pathname, location.hash]);

  // Smooth scroll handler for section links
  const handleNavClick = (e, sectionId) => {
    if (location.pathname === '/') {
      e.preventDefault();
      setMobileMenuOpen(false);
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('home');
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          setActiveSection(sectionId);
        }
      }
    } else {
      // If on subpage, navigate to /#section
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <>
      {/* Scroll Progress Indicator */}
      <div
        className="progress"
        style={{
          transform: `scaleX(${scrollProgress})`,
          position: 'fixed',
          top: 0,
          left: 0,
          height: '2.5px',
          width: '100%',
          transformOrigin: '0 50%',
          zIndex: 600,
          background: 'linear-gradient(90deg, var(--accent), var(--primary))',
        }}
      />

      {/* Fixed Header Wrapper — permanently fixed at top */}
      <div className={`site-header-wrapper ${scrolled ? 'scrolled' : ''}`}>
        {/* Topstrip */}
        <div className={`topstrip-wrap ${scrolled ? 'collapsed' : ''}`}>
          <div className="topstrip">
            <div className="container">
              <div>
                <span>
                  <Icon name="phone" />
                  <a href="tel:+94112345678">+94 11 234 5678</a>
                </span>
                <span className="r">
                  <Icon name="mail" />
                  <a href="mailto:support@stockpulse.lk">support@stockpulse.lk</a>
                </span>
              </div>
              <div>
                <span className="r">
                  <Icon name="clock" />
                  Mon–Sat 07:30–18:30 · Support desk 24/7
                </span>
                <span className="iso-badge" style={{ margin: 0 }}>
                  <Icon name="shield" />
                  ISO 9001 aligned processes
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Nav */}
        <header className={`nav ${scrolled ? 'scrolled' : ''} ${mobileMenuOpen ? 'open' : ''}`}>
          <div className="container">
            <BrandLogo to="/" onClick={(e) => handleNavClick(e, 'home')} />

            <nav className="nav-links" ref={navLinksRef} aria-label="Main">
              <a
                href="#home"
                data-nav="home"
                className={activeSection === 'home' ? 'active' : ''}
                onClick={(e) => handleNavClick(e, 'home')}
              >
                Home
              </a>
              <a
                href="#about"
                data-nav="about"
                className={activeSection === 'about' ? 'active' : ''}
                onClick={(e) => handleNavClick(e, 'about')}
              >
                About Us
              </a>
              <a
                href="#services"
                data-nav="services"
                className={activeSection === 'services' ? 'active' : ''}
                onClick={(e) => handleNavClick(e, 'services')}
              >
                Services
              </a>
              <a
                href="#contact"
                data-nav="contact"
                className={activeSection === 'contact' ? 'active' : ''}
                onClick={(e) => handleNavClick(e, 'contact')}
              >
                Contact Us
              </a>
              <NavLink
                to="/styleguide"
                data-nav="styleguide"
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                Style guide
              </NavLink>

              {/* Sliding Active Underline Indicator */}
              <div
                className="nav-sliding-underline"
                style={{
                  left: `${indicatorStyle.left}px`,
                  width: `${indicatorStyle.width}px`,
                  opacity: indicatorStyle.opacity,
                }}
              />
            </nav>

            <div className="nav-cta">
              <ThemeToggle />
              <Link to="/login" className="btn ghost sm">
                Log in
              </Link>
              <Link to="/login#register" className="btn primary sm">
                Get started
              </Link>
              <button
                type="button"
                className="iconbtn burger"
                aria-label="Menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(prev => !prev)}
              >
                <Icon name={mobileMenuOpen ? 'x' : 'menu'} />
              </button>
            </div>
          </div>

          {/* Mobile dropdown menu */}
          {mobileMenuOpen && (
            <div className="mobile-nav-panel">
              <div className="mobile-nav-inner">
                <a
                  href="#home"
                  onClick={(e) => handleNavClick(e, 'home')}
                  className={`mobile-nav-link ${activeSection === 'home' ? 'active' : ''}`}
                >
                  Home
                </a>
                <a
                  href="#about"
                  onClick={(e) => handleNavClick(e, 'about')}
                  className={`mobile-nav-link ${activeSection === 'about' ? 'active' : ''}`}
                >
                  About Us
                </a>
                <a
                  href="#services"
                  onClick={(e) => handleNavClick(e, 'services')}
                  className={`mobile-nav-link ${activeSection === 'services' ? 'active' : ''}`}
                >
                  Services
                </a>
                <a
                  href="#contact"
                  onClick={(e) => handleNavClick(e, 'contact')}
                  className={`mobile-nav-link ${activeSection === 'contact' ? 'active' : ''}`}
                >
                  Contact Us
                </a>
                <NavLink
                  to="/styleguide"
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                >
                  Style guide
                </NavLink>
                <div className="flex gap-2 pt-3 border-t border-[var(--border)] mt-2">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn ghost sm flex-1">
                    Log in
                  </Link>
                  <Link to="/login#register" onClick={() => setMobileMenuOpen(false)} className="btn primary sm flex-1">
                    Get started
                  </Link>
                </div>
              </div>
            </div>
          )}
        </header>
      </div>
    </>
  );
}
