import { useEffect } from 'react'
import HeroSection from '../components/HeroSection'
import FeatureCard from '../components/FeatureCard'
import StatsCounter from '../components/StatsCounter'
import TestimonialSlider from '../components/TestimonialSlider'
import PricingTable from '../components/PricingTable'
import { features, stats, testimonials, pricingPlans, howItWorks } from '../data/mockData'
import { scrollToElement } from '../utils/helpers'
import './LandingPage.css'

function LandingPage() {
  useEffect(() => {
    // Handle hash-based scrolling (e.g., /#features)
    const hash = window.location.hash.replace('#', '')
    if (hash) {
      setTimeout(() => scrollToElement(hash), 100)
    }
  }, [])

  return (
    <div className="landing-page">
      {/* Hero */}
      <HeroSection />

      {/* Stats */}
      <section className="landing-stats">
        <StatsCounter stats={stats} />
      </section>

      {/* Features */}
      <section className="landing-section" id="features">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Why ASTRA?</span>
            <h2 className="section-title">
              Everything You Need to <span className="gradient-text">Understand Your Students</span>
            </h2>
            <p className="section-subtitle">
              Go beyond grades. ASTRA gives you a complete picture — academic depth, sports ability,
              behavioural patterns, and AI-powered insights — all in one platform.
            </p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                delay={index * 100}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Competitor Comparison Grid */}
      <section className="landing-section comparison-section" id="comparison">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-tag">How We Compare</span>
            <h2 className="section-title">
              Why Schools Choose <span className="gradient-text">ASTRA</span>
            </h2>
            <p className="section-subtitle">
              Most diagnostic platforms treat physical wellness, academics, and syllabus maps as completely isolated silos. ASTRA synthesizes them into one unified, actionable remedial cockpit.
            </p>
          </div>

          <div className="glass-card comparison-table-card">
            <div className="comparison-table-wrapper">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Feature Capability</th>
                    <th className="highlight-col">ASTRA AI</th>
                    <th>Splink Pro</th>
                    <th>Traditional Labs</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="feature-desc">
                      <strong>Unified Academic & Sports Diagnostics</strong>
                      <span>Consolidate classroom exam analytics and smartwatch sports kinematics side-by-side.</span>
                    </td>
                    <td className="highlight-col val-checked">✨ Yes (Integrated)</td>
                    <td className="val-failed">❌ Sports Only</td>
                    <td className="val-failed">❌ Fitness Only</td>
                  </tr>
                  <tr>
                    <td className="feature-desc">
                      <strong>Handwritten Paper HTR OCR Scanner</strong>
                      <span>Teacher snaps a photo of written school exams to instantly digitize and grade responses.</span>
                    </td>
                    <td className="highlight-col val-checked">✨ Yes (Google Vision)</td>
                    <td className="val-failed">❌ Manual Inputs Only</td>
                    <td className="val-failed">❌ None</td>
                  </tr>
                  <tr>
                    <td className="feature-desc">
                      <strong>Generative AI Remedial Handouts</strong>
                      <span>Compiles printable textbook-style study booklets mapped to class/student concepts in 1-click.</span>
                    </td>
                    <td className="highlight-col val-checked">✨ Yes (1-Click PDF)</td>
                    <td className="val-failed">❌ Standard Reports Only</td>
                    <td className="val-failed">❌ None</td>
                  </tr>
                  <tr>
                    <td className="feature-desc">
                      <strong>Dynamic 6-Board Syllabus Mapping</strong>
                      <span>MAPPED to exact CBSE, ICSE, UP, Maharashtra, Karnataka, and Delhi state curriculum chapters.</span>
                    </td>
                    <td className="highlight-col val-checked">✨ Yes (Auto-Seeded)</td>
                    <td className="val-failed">❌ Basic General Metrics</td>
                    <td className="val-failed">❌ None</td>
                  </tr>
                  <tr>
                    <td className="feature-desc">
                      <strong>In-Browser Video Biomechanics</strong>
                      <span>Smart kinematic track of student joint flexion angles directly from browser video uploads.</span>
                    </td>
                    <td className="highlight-col val-checked">✨ Yes (MediaPipe)</td>
                    <td className="val-failed">❌ External App Required</td>
                    <td className="val-failed">🛑 Multi-Lakh Hardware</td>
                  </tr>
                  <tr>
                    <td className="feature-desc">
                      <strong>Offline/Cloud Dual Access</strong>
                      <span>Operates smoothly over offline sync models in rural areas with local regional caching.</span>
                    </td>
                    <td className="highlight-col val-checked">✨ Yes (Local DB)</td>
                    <td className="val-checked">✔ Yes</td>
                    <td className="val-failed">❌ Cloud-Heavy Only</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="landing-section how-it-works-section" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Simple Process</span>
            <h2 className="section-title">
              Get Started in <span className="gradient-text">4 Easy Steps</span>
            </h2>
          </div>
          <div className="steps-grid">
            {howItWorks.map((item) => (
              <div className="step-card" key={item.step}>
                <div className="step-number">{item.step}</div>
                <div className="step-connector"></div>
                <h3 className="step-title">{item.title}</h3>
                <p className="step-description">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="landing-section testimonials-section" id="testimonials">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Trusted by Educators</span>
            <h2 className="section-title">
              What <span className="gradient-text">Schools Say</span> About Us
            </h2>
          </div>
          <TestimonialSlider testimonials={testimonials} />
        </div>
      </section>

      {/* Pricing */}
      <section className="landing-section pricing-section" id="pricing">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Pricing</span>
            <h2 className="section-title">
              Plans That <span className="gradient-text">Fit Every School</span>
            </h2>
            <p className="section-subtitle">
              Start free. Upgrade when you're ready. No hidden fees, no lock-in contracts.
            </p>
          </div>
          <PricingTable plans={pricingPlans} />
        </div>
      </section>

      {/* CTA Banner */}
      <section className="landing-section cta-section">
        <div className="container">
          <div className="cta-banner">
            <div className="cta-glow"></div>
            <h2 className="cta-title">Ready to Transform Your School?</h2>
            <p className="cta-subtitle">
              Join 120+ schools already using ASTRA to unlock their students' potential.
              Start with a free pilot — no credit card needed.
            </p>
            <div className="cta-actions">
              <a href="mailto:hello@astra.com" className="btn-primary btn-lg">
                Book a Free Demo
              </a>
              <a href="/demo/student" className="btn-secondary btn-lg">
                Try the Demo →
              </a>
            </div>
            <p className="cta-trust">🔒 Your data is secure. We comply with Indian data protection standards.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage
