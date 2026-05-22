import { useState, useMemo } from 'react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Legend, BarChart, Bar, Cell
} from 'recharts'
import { students } from '../data/mockData'
import { getInitials, stringToColor, getScoreColor, getScoreLabel, calculateRank } from '../utils/helpers'
import ProgressRing from '../components/ProgressRing'
import './DemoStudentProfile.css'

function DemoStudentProfile() {
  const [selectedStudentId, setSelectedStudentId] = useState(1)

  const student = useMemo(
    () => students.find(s => s.id === selectedStudentId) || students[0],
    [selectedStudentId]
  )

  const academicRank = calculateRank(students, student.id, 'academic.overall')
  const sportsRank = calculateRank(students, student.id, 'sports.overall')

  // Prepare radar chart data
  const radarData = [
    { subject: 'Math', score: student.academic.math, fullMark: 100 },
    { subject: 'Science', score: student.academic.science, fullMark: 100 },
    { subject: 'English', score: student.academic.english, fullMark: 100 },
    { subject: 'Hindi', score: student.academic.hindi, fullMark: 100 },
    { subject: 'Social St.', score: student.academic.socialStudies, fullMark: 100 },
  ]

  const sportsRadarData = [
    { subject: 'Running', score: student.sports.running, fullMark: 100 },
    { subject: 'Cricket', score: student.sports.cricket, fullMark: 100 },
    { subject: 'Yoga', score: student.sports.yoga, fullMark: 100 },
    { subject: 'Kabaddi', score: student.sports.kabaddi, fullMark: 100 },
  ]

  // Topic breakdown for bar chart
  const topicData = student.topicBreakdown?.math || []

  return (
    <div className="demo-profile">
      {/* Header Banner */}
      <div className="profile-banner">
        <div className="banner-bg"></div>
        <div className="container">
          <div className="banner-content">
            <div className="banner-left">
              <span className="demo-badge">🎓 Demo Student Profile</span>
              <h1 className="banner-title">Student 360° View</h1>
              <p className="banner-subtitle">
                Complete academic and sports performance analysis with AI-powered insights
              </p>
            </div>
            <div className="banner-right">
              <label className="student-selector-label">Select Student:</label>
              <select
                className="student-selector"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(Number(e.target.value))}
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.class}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="container profile-content">
        {/* Student Info Card */}
        <div className="student-info-card glass-card">
          <div className="student-avatar" style={{ background: stringToColor(student.name) }}>
            {getInitials(student.name)}
          </div>
          <div className="student-details">
            <h2 className="student-name">{student.name}</h2>
            <div className="student-meta">
              <span>📚 Class {student.class}</span>
              <span>🎫 Roll No. {student.rollNo}</span>
              <span>📅 Attendance: {student.attendance}%</span>
            </div>
          </div>
          <div className="student-scores">
            <div className="score-pill">
              <span className="score-label">Academic</span>
              <span className="score-value" style={{ color: getScoreColor(student.academic.overall) }}>
                {student.academic.overall}%
              </span>
              <span className="score-rank">Rank #{academicRank}</span>
            </div>
            <div className="score-pill">
              <span className="score-label">Sports</span>
              <span className="score-value" style={{ color: getScoreColor(student.sports.overall) }}>
                {student.sports.overall}%
              </span>
              <span className="score-rank">Rank #{sportsRank}</span>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="charts-row">
          {/* Academic Radar */}
          <div className="chart-card glass-card">
            <h3 className="chart-title">📊 Academic Performance</h3>
            <ResponsiveContainer width="100%" height={320}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 13 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#6366f1"
                  fill="rgba(99,102,241,0.25)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#6366f1' }}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#f8fafc'
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Sports Radar */}
          <div className="chart-card glass-card">
            <h3 className="chart-title">🏃 Sports Performance</h3>
            <ResponsiveContainer width="100%" height={320}>
              <RadarChart data={sportsRadarData} cx="50%" cy="50%" outerRadius="75%">
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 13 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#10b981"
                  fill="rgba(16,185,129,0.25)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#10b981' }}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#f8fafc'
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance Rings */}
        <div className="rings-row">
          <div className="glass-card rings-card">
            <h3 className="chart-title">🎯 Subject Breakdown</h3>
            <div className="rings-grid">
              <ProgressRing value={student.academic.math} max={100} label="Math" size={100} strokeWidth={7} />
              <ProgressRing value={student.academic.science} max={100} label="Science" size={100} strokeWidth={7} />
              <ProgressRing value={student.academic.english} max={100} label="English" size={100} strokeWidth={7} />
              <ProgressRing value={student.academic.hindi} max={100} label="Hindi" size={100} strokeWidth={7} />
              <ProgressRing value={student.academic.socialStudies} max={100} label="Social St." size={100} strokeWidth={7} />
            </div>
          </div>
        </div>

        {/* Trend + Topic Breakdown Row */}
        <div className="charts-row">
          {/* Monthly Trend */}
          <div className="chart-card glass-card">
            <h3 className="chart-title">📈 6-Month Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={student.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis domain={[40, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#f8fafc'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="academic"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#6366f1' }}
                  name="Academic"
                />
                <Line
                  type="monotone"
                  dataKey="sports"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#10b981' }}
                  name="Sports"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Topic Breakdown Bar Chart */}
          <div className="chart-card glass-card">
            <h3 className="chart-title">🔍 Math Topic Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topicData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis type="category" dataKey="topic" tick={{ fill: '#94a3b8', fontSize: 12 }} width={100} />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#f8fafc'
                  }}
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} name="Score">
                  {topicData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={entry.score >= 75 ? '#10b981' : entry.score >= 50 ? '#f59e0b' : '#ef4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weak Points + AI Tips */}
        <div className="insights-row">
          {/* Weak Points */}
          <div className="glass-card insights-card">
            <h3 className="chart-title">⚠️ Weak Points Identified</h3>
            <div className="weak-points-list">
              {student.weakPoints.map((point, index) => (
                <div className="weak-point-item" key={index}>
                  <div className="weak-point-icon">🔴</div>
                  <div className="weak-point-text">
                    <span className="weak-point-name">{point}</span>
                    <span className="weak-point-severity">Needs immediate attention</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Tips */}
          <div className="glass-card insights-card ai-tips-card">
            <h3 className="chart-title">🧠 AI-Powered Recommendations</h3>
            <div className="ai-tips-list">
              {student.aiTips.map((tip, index) => (
                <div className="ai-tip-item" key={index}>
                  <div className="ai-tip-number">{index + 1}</div>
                  <p className="ai-tip-text">{tip}</p>
                </div>
              ))}
            </div>
            <div className="ai-badge">
              <span>✨ Powered by ASTRA AI Engine</span>
            </div>
          </div>
        </div>

        {/* Behavioural Metrics */}
        <div className="behavioural-row">
          <div className="glass-card behavioural-card">
            <h3 className="chart-title">🧑‍🎓 Behavioural Metrics</h3>
            <div className="behavioural-grid">
              <div className="behavioural-item">
                <div className="behavioural-label">Engagement</div>
                <div className="behavioural-bar-track">
                  <div
                    className="behavioural-bar-fill"
                    style={{
                      width: `${student.behavioural.engagement}%`,
                      background: getScoreColor(student.behavioural.engagement)
                    }}
                  ></div>
                </div>
                <span className="behavioural-value">{student.behavioural.engagement}%</span>
              </div>
              <div className="behavioural-item">
                <div className="behavioural-label">Discipline</div>
                <div className="behavioural-bar-track">
                  <div
                    className="behavioural-bar-fill"
                    style={{
                      width: `${student.behavioural.discipline}%`,
                      background: getScoreColor(student.behavioural.discipline)
                    }}
                  ></div>
                </div>
                <span className="behavioural-value">{student.behavioural.discipline}%</span>
              </div>
              <div className="behavioural-item">
                <div className="behavioural-label">Participation</div>
                <div className="behavioural-bar-track">
                  <div
                    className="behavioural-bar-fill"
                    style={{
                      width: `${student.behavioural.participation}%`,
                      background: getScoreColor(student.behavioural.participation)
                    }}
                  ></div>
                </div>
                <span className="behavioural-value">{student.behavioural.participation}%</span>
              </div>
            </div>
          </div>

          {/* Overall Assessment */}
          <div className="glass-card behavioural-card overall-card">
            <h3 className="chart-title">📋 Overall Assessment</h3>
            <div className="overall-summary">
              <div className="overall-item">
                <span className="overall-label">Performance Level</span>
                <span className="overall-value" style={{ color: getScoreColor(student.academic.overall) }}>
                  {getScoreLabel(student.academic.overall)}
                </span>
              </div>
              <div className="overall-item">
                <span className="overall-label">Academic Rank</span>
                <span className="overall-value">#{academicRank} of {students.length}</span>
              </div>
              <div className="overall-item">
                <span className="overall-label">Sports Rank</span>
                <span className="overall-value">#{sportsRank} of {students.length}</span>
              </div>
              <div className="overall-item">
                <span className="overall-label">Attendance</span>
                <span className="overall-value" style={{ color: getScoreColor(student.attendance) }}>
                  {student.attendance}%
                </span>
              </div>
              <div className="overall-item">
                <span className="overall-label">Weak Areas</span>
                <span className="overall-value weak-count">{student.weakPoints.length} identified</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DemoStudentProfile
