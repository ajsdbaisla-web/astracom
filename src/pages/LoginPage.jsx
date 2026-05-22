import { useState } from 'react'
import { Link } from 'react-router-dom'
import './LoginPage.css'

function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [role, setRole] = useState('student')
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    school: '',
  })

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    alert(`🚀 ${isLogin ? 'Login' : 'Registration'} coming soon in Phase 2!\n\nThis is a demo — backend is not connected yet.`)
  }

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-glow login-glow-1"></div>
        <div className="login-glow login-glow-2"></div>
      </div>

      <div className="login-container">
        {/* Left Panel */}
        <div className="login-info">
          <Link to="/" className="login-logo">
            <span className="login-logo-icon">◆</span>
            <span className="login-logo-text">ASTRA</span>
          </Link>
          <h1 className="login-headline">
            Welcome Back to <span className="gradient-text">ASTRA</span>
          </h1>
          <p className="login-desc">
            Academic & Sports Tracking for Regional Academies.
            Sign in to access your dashboard and student insights.
          </p>
          <div className="login-features">
            <div className="login-feature">
              <span className="login-feature-icon">📊</span>
              <span>360° Student Profiles</span>
            </div>
            <div className="login-feature">
              <span className="login-feature-icon">🧠</span>
              <span>AI-Powered Weak Point Detection</span>
            </div>
            <div className="login-feature">
              <span className="login-feature-icon">🏃</span>
              <span>Sports + Academic Tracking</span>
            </div>
            <div className="login-feature">
              <span className="login-feature-icon">📈</span>
              <span>Real-time Progress Reports</span>
            </div>
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className="login-form-wrapper">
          <div className="login-form-card glass-card">
            {/* Toggle */}
            <div className="login-toggle">
              <button
                className={`login-toggle-btn ${isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(true)}
              >
                Sign In
              </button>
              <button
                className={`login-toggle-btn ${!isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(false)}
              >
                Sign Up
              </button>
            </div>

            {/* Role Selector */}
            <div className="role-selector">
              <label className="role-label">I am a:</label>
              <div className="role-options">
                {[
                  { value: 'student', label: '🎓 Student', },
                  { value: 'teacher', label: '👨‍🏫 Teacher' },
                  { value: 'admin', label: '🏫 Admin' },
                ].map((r) => (
                  <button
                    key={r.value}
                    className={`role-btn ${role === r.value ? 'active' : ''}`}
                    onClick={() => setRole(r.value)}
                    type="button"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              {!isLogin && (
                <>
                  <div className="form-group">
                    <label className="form-label" htmlFor="login-name">Full Name</label>
                    <input
                      id="login-name"
                      className="form-input"
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="login-school">School Name</label>
                    <input
                      id="login-school"
                      className="form-input"
                      type="text"
                      name="school"
                      placeholder="Enter your school name"
                      value={formData.school}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  className="form-input"
                  type="email"
                  name="email"
                  placeholder="you@school.edu.in"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  className="form-input"
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              {isLogin && (
                <div className="form-extras">
                  <label className="form-checkbox">
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>
                  <a href="#" className="form-forgot">Forgot password?</a>
                </div>
              )}

              <button type="submit" className="btn-primary login-submit">
                {isLogin ? 'Sign In' : 'Create Account'}
              </button>

              <p className="form-alt">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <button
                  type="button"
                  className="form-alt-link"
                  onClick={() => setIsLogin(!isLogin)}
                >
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </button>
              </p>
            </form>

            <div className="demo-notice">
              <p>🎯 <strong>Want to explore first?</strong></p>
              <div className="demo-links">
                <Link to="/demo/student" className="demo-link">Student Demo →</Link>
                <Link to="/demo/teacher" className="demo-link">Teacher Demo →</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
