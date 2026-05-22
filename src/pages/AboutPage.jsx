import { Link } from 'react-router-dom'
import './AboutPage.css'

function AboutPage() {
  const team = [
    { name: 'You', role: 'Founder & Educator', emoji: '🎓', desc: 'Former tutor passionate about understanding every student\'s true potential.' },
    { name: 'AI Engine', role: 'Weak-Point Detector', emoji: '🧠', desc: 'Analyzes patterns across subjects and sports to find exactly where students need help.' },
    { name: 'Data Analytics', role: 'Trend Tracker', emoji: '📊', desc: 'Tracks performance over time, spotting improvements and regressions automatically.' },
  ]

  const milestones = [
    { year: '2025', title: 'Idea Born', desc: 'Recognized the gap in Indian education — students lack clarity on their strengths and weaknesses.' },
    { year: '2025', title: 'Research Phase', desc: 'Studied 50+ schools, interviewed teachers and parents to understand real pain points.' },
    { year: '2026', title: 'Platform Launch', desc: 'ASTRA goes live — combining academic and sports tracking with AI-powered insights.' },
    { year: '2026', title: 'Scale Up', desc: 'Targeting 500+ schools across India. Building coach dashboard and parent portal.' },
  ]

  return (
    <div className="about-page">
      {/* Hero */}
      <section className="about-hero">
        <div className="about-hero-bg"></div>
        <div className="container">
          <div className="about-hero-content">
            <span className="section-tag">About ASTRA</span>
            <h1 className="about-title">
              Empowering Every <span className="gradient-text">Indian Student</span> to Shine
            </h1>
            <p className="about-subtitle">
              ASTRA — <strong>Academic and Sports Tracking for Regional Academies</strong> — is India's
              first platform that gives schools a complete picture of every student. Not just marks,
              but the story behind the marks.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="about-section">
        <div className="container">
          <div className="mission-grid">
            <div className="mission-card glass-card">
              <div className="mission-icon">🎯</div>
              <h3>Our Mission</h3>
              <p>
                To help every Indian student discover their unique strengths — whether in the
                classroom or on the playground — and give teachers the data they need to make
                a real difference.
              </p>
            </div>
            <div className="mission-card glass-card">
              <div className="mission-icon">💡</div>
              <h3>The Problem</h3>
              <p>
                Indian students are judged by exam scores alone. A cricket prodigy who struggles
                in Math gets labelled "weak." A coding genius who can't run fast is told to "do
                better in sports." We're changing this.
              </p>
            </div>
            <div className="mission-card glass-card">
              <div className="mission-icon">🚀</div>
              <h3>Our Solution</h3>
              <p>
                A 360° student profile that tracks both academics AND sports. AI identifies weak
                points at the topic level. Teachers get heatmaps. Parents get actionable tips.
                Students get a clear path forward.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="about-section timeline-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Our Journey</span>
            <h2 className="section-title">
              From <span className="gradient-text">Classroom to Platform</span>
            </h2>
          </div>
          <div className="timeline">
            {milestones.map((m, idx) => (
              <div className="timeline-item" key={idx}>
                <div className="timeline-dot"></div>
                <div className="timeline-connector"></div>
                <div className="timeline-card glass-card">
                  <span className="timeline-year">{m.year}</span>
                  <h4 className="timeline-title">{m.title}</h4>
                  <p className="timeline-desc">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="about-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">The Engine</span>
            <h2 className="section-title">
              What <span className="gradient-text">Powers ASTRA</span>
            </h2>
          </div>
          <div className="team-grid">
            {team.map((member, idx) => (
              <div className="team-card glass-card" key={idx}>
                <div className="team-emoji">{member.emoji}</div>
                <h3 className="team-name">{member.name}</h3>
                <span className="team-role">{member.role}</span>
                <p className="team-desc">{member.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* India Focus */}
      <section className="about-section india-section">
        <div className="container">
          <div className="india-card glass-card">
            <h2 className="india-title">🇮🇳 Built for India, by India</h2>
            <p className="india-desc">
              ASTRA understands the Indian education system — CBSE, ICSE, and State Boards. We support
              Hindi and English. We know that Kabaddi is as important as Cricket. We're building the
              tool that Indian schools actually need.
            </p>
            <div className="india-stats">
              <div className="india-stat">
                <span className="india-stat-value">1.5M+</span>
                <span className="india-stat-label">Schools in India</span>
              </div>
              <div className="india-stat">
                <span className="india-stat-value">265M</span>
                <span className="india-stat-label">Students Enrolled</span>
              </div>
              <div className="india-stat">
                <span className="india-stat-value">92%</span>
                <span className="india-stat-label">Lack Individual Tracking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="about-section about-cta">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="section-title">Ready to Transform Your School?</h2>
          <p className="about-subtitle" style={{ maxWidth: '600px', margin: '0 auto 32px' }}>
            Join the movement. Give your students the clarity they deserve.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="mailto:hello@astra.com" className="btn-primary" style={{ padding: '14px 32px' }}>
              Get in Touch
            </a>
            <Link to="/demo/student" className="btn-secondary" style={{ padding: '14px 32px' }}>
              See the Demo →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
