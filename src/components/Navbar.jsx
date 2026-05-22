import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Features', path: '/#features' },
  { label: 'Demo', path: '/demo/student' },
  { label: 'Pricing', path: '/#pricing' },
  { label: 'About', path: '/about' },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  /* ── Scroll detection ── */
  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 20);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  /* ── Close mobile menu on route change ── */
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  /* ── Lock body scroll when mobile menu is open ── */
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  /* ── Helpers ── */
  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path.startsWith('/#')) return location.pathname === '/' && location.hash === path.slice(1);
    return location.pathname.startsWith(path);
  };

  const handleNavClick = (e, path) => {
    if (path.startsWith('/#')) {
      e.preventDefault();
      const id = path.slice(2);
      if (location.pathname === '/') {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = path;
      }
    }
    setMobileOpen(false);
  };

  const renderLink = (link, className) => {
    const activeClass = isActive(link.path) ? `${className}--active` : '';

    if (link.path.startsWith('/#')) {
      return (
        <a
          key={link.label}
          href={link.path}
          className={`${className} ${activeClass}`}
          onClick={(e) => handleNavClick(e, link.path)}
        >
          {link.label}
        </a>
      );
    }

    return (
      <Link
        key={link.label}
        to={link.path}
        className={`${className} ${activeClass}`}
        onClick={() => setMobileOpen(false)}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <>
      <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="navbar__container">
          {/* ── Brand ── */}
          <Link to="/" className="navbar__brand">
            <span className="navbar__logo-icon">◆</span>
            <div className="navbar__logo-text-group">
              <span className="navbar__logo-name">ASTRA</span>
              <span className="navbar__logo-subtitle">
                Academic &amp; Sports Tracking for Regional Academies
              </span>
            </div>
          </Link>

          {/* ── Desktop Nav ── */}
          <div className="navbar__nav">
            {NAV_LINKS.map((link) => renderLink(link, 'navbar__link'))}
          </div>

          {/* ── Desktop Actions ── */}
          <div className="navbar__actions">
            <Link to="/login" className="navbar__btn-login">
              Login
            </Link>
            <Link to="/register" className="navbar__btn-start">
              <span>Get Started</span>
            </Link>
          </div>

          {/* ── Hamburger ── */}
          <button
            className={`navbar__hamburger ${mobileOpen ? 'navbar__hamburger--open' : ''}`}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            <span className="navbar__hamburger-line" />
            <span className="navbar__hamburger-line" />
            <span className="navbar__hamburger-line" />
          </button>
        </div>

        {/* ── Mobile Menu ── */}
        <div
          className={`navbar__mobile-menu ${mobileOpen ? 'navbar__mobile-menu--open' : ''}`}
        >
          {NAV_LINKS.map((link) => renderLink(link, 'navbar__mobile-link'))}

          <div className="navbar__mobile-actions">
            <Link
              to="/login"
              className="navbar__mobile-btn-login"
              onClick={() => setMobileOpen(false)}
            >
              Login
            </Link>
            <Link
              to="/register"
              className="navbar__mobile-btn-start"
              onClick={() => setMobileOpen(false)}
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Spacer to offset content below fixed navbar */}
      <div className="navbar__spacer" />
    </>
  );
}

export default Navbar;
