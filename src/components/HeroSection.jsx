import { Link } from 'react-router-dom';
import './HeroSection.css';

function HeroSection() {
  return (
    <section className="hero-section">
      {/* Animated gradient background */}
      <div className="hero-section__bg" />

      {/* Grid dot overlay */}
      <div className="hero-section__grid" />

      {/* Floating geometric shapes */}
      <div className="hero-section__shapes">
        <div className="hero-section__shape hero-section__shape--1" />
        <div className="hero-section__shape hero-section__shape--2" />
        <div className="hero-section__shape hero-section__shape--3" />
        <div className="hero-section__shape hero-section__shape--4" />
        <div className="hero-section__shape hero-section__shape--hex hero-section__shape--5" />
        <div className="hero-section__shape hero-section__shape--hex hero-section__shape--6" />
      </div>

      {/* Main content */}
      <div className="hero-section__content">
        {/* Left — text column */}
        <div className="hero-section__text">
          <h1 className="hero-section__headline">
            Discover Every Student's
            <br />
            <span className="hero-section__headline-gradient">True Potential</span>
          </h1>

          <p className="hero-section__subtitle">
            India's first AI-powered platform that maps academic AND sports abilities
            — revealing strengths, pinpointing weaknesses, and lighting the path to
            excellence.
          </p>

          <div className="hero-section__ctas">
            <button className="hero-section__btn hero-section__btn--primary" type="button">
              Book a Demo
            </button>
            <Link to="/demo/student" className="hero-section__btn hero-section__btn--outline">
              See It In Action
            </Link>
          </div>

          <div className="hero-section__trust">
            <span className="hero-section__trust-item">🏫 120+ Schools</span>
            <span className="hero-section__trust-dot" />
            <span className="hero-section__trust-item">👨‍🎓 15,000+ Students</span>
            <span className="hero-section__trust-dot" />
            <span className="hero-section__trust-item">🎯 87% Improvement Rate</span>
          </div>
        </div>

        {/* Right — decorative illustration */}
        <div className="hero-section__illustration">
          <div className="hero-section__viz">
            {/* Orbit rings */}
            <div className="hero-section__viz-ring hero-section__viz-ring--1" />
            <div className="hero-section__viz-ring hero-section__viz-ring--2" />
            <div className="hero-section__viz-ring hero-section__viz-ring--3" />

            {/* Central orb */}
            <div className="hero-section__viz-core">
              <div className="hero-section__viz-core-inner" />
            </div>

            {/* Orbiting nodes */}
            <div className="hero-section__viz-node hero-section__viz-node--1" />
            <div className="hero-section__viz-node hero-section__viz-node--2" />
            <div className="hero-section__viz-node hero-section__viz-node--3" />

            {/* Mini bar chart */}
            <div className="hero-section__viz-bars">
              <div className="hero-section__viz-bar hero-section__viz-bar--1" />
              <div className="hero-section__viz-bar hero-section__viz-bar--2" />
              <div className="hero-section__viz-bar hero-section__viz-bar--3" />
              <div className="hero-section__viz-bar hero-section__viz-bar--4" />
              <div className="hero-section__viz-bar hero-section__viz-bar--5" />
            </div>

            {/* Floating glass cards */}
            <div className="hero-section__viz-card hero-section__viz-card--1">
              <div className="hero-section__viz-card-label">Performance</div>
              <div className="hero-section__viz-card-value">92.4%</div>
            </div>
            <div className="hero-section__viz-card hero-section__viz-card--2">
              <div className="hero-section__viz-card-label">Growth</div>
              <div className="hero-section__viz-card-value hero-section__viz-card-value--green">
                +18.7%
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
