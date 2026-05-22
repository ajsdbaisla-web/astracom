import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Academic Tracking', path: '/#features' },
      { label: 'Sports Analytics', path: '/#features' },
      { label: 'Report Cards', path: '/#features' },
      { label: 'Parent Portal', path: '/#features' },
      { label: 'AI Insights', path: '/#features' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', path: '/about' },
      { label: 'Careers', path: '/careers' },
      { label: 'Contact', path: '/contact' },
      { label: 'Partners', path: '/partners' },
      { label: 'Press', path: '/press' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', path: '/blog' },
      { label: 'Documentation', path: '/docs' },
      { label: 'FAQ', path: '/faq' },
      { label: 'Help Center', path: '/help' },
      { label: 'API', path: '/api' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Cookie Policy', path: '/cookies' },
      { label: 'Data Protection', path: '/data-protection' },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: '𝕏', href: 'https://twitter.com', title: 'Twitter / X' },
  { label: 'in', href: 'https://linkedin.com', title: 'LinkedIn' },
  { label: '▶', href: 'https://youtube.com', title: 'YouTube' },
  { label: '📧', href: 'mailto:hello@astra.com', title: 'Email' },
];

function Footer() {
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      // Newsletter subscription logic would go here
      setEmail('');
    }
  };

  const handleHashLink = (e, path) => {
    if (path.startsWith('/#')) {
      e.preventDefault();
      const id = path.slice(2);
      if (window.location.pathname === '/') {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = path;
      }
    }
  };

  return (
    <footer className="footer">
      <div className="footer__container">
        {/* ── Top: Brand + Newsletter ── */}
        <div className="footer__top">
          <div className="footer__brand">
            <Link to="/" className="footer__brand-link">
              <span className="footer__brand-icon">◆</span>
              <span className="footer__brand-name">ASTRA</span>
            </Link>
            <p className="footer__tagline">
              Empowering Indian schools with intelligent academic and sports
              tracking. Building a data-driven future for every student.
            </p>

            {/* Social */}
            <div className="footer__social">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.title}
                  href={social.href}
                  className="footer__social-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  title={social.title}
                  aria-label={social.title}
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <div className="footer__newsletter">
            <h4 className="footer__newsletter-title">Stay Updated</h4>
            <p className="footer__newsletter-text">
              Get the latest updates on features, tips, and education insights
              delivered to your inbox.
            </p>
            <form
              className="footer__newsletter-form"
              onSubmit={handleNewsletterSubmit}
            >
              <input
                type="email"
                className="footer__newsletter-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address for newsletter"
                required
              />
              <button type="submit" className="footer__newsletter-btn">
                <span>Subscribe</span>
              </button>
            </form>
          </div>
        </div>

        {/* ── Link Columns ── */}
        <div className="footer__columns">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="footer__column">
              <h5 className="footer__column-title">{column.title}</h5>
              <ul className="footer__column-list">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.path.startsWith('/#') ? (
                      <a
                        href={link.path}
                        className="footer__column-link"
                        onClick={(e) => handleHashLink(e, link.path)}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.path} className="footer__column-link">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Bottom Bar ── */}
        <div className="footer__bottom">
          <p className="footer__copyright">
            © {new Date().getFullYear()}{' '}
            <span className="footer__copyright-highlight">ASTRA</span>.
            Empowering every Indian student.
          </p>
          <div className="footer__bottom-links">
            <Link to="/privacy" className="footer__bottom-link">
              Privacy
            </Link>
            <Link to="/terms" className="footer__bottom-link">
              Terms
            </Link>
            <Link to="/cookies" className="footer__bottom-link">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
