import { useState, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, LineChart, Line, Legend, PieChart, Pie
} from 'recharts'
import { students, classData } from '../data/mockData'
import { getInitials, stringToColor, getScoreColor, getScoreLabel } from '../utils/helpers'
import './DemoTeacherDashboard.css'

function DemoTeacherDashboard() {
  const [sortBy, setSortBy] = useState('academic.overall')
  const [sortOrder, setSortOrder] = useState('desc')
  const [filterSubject, setFilterSubject] = useState('all')

  // Sort students
  const sortedStudents = useMemo(() => {
    return [...students].sort((a, b) => {
      const aVal = sortBy.split('.').reduce((obj, key) => obj[key], a)
      const bVal = sortBy.split('.').reduce((obj, key) => obj[key], b)
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal
    })
  }, [sortBy, sortOrder])

  // At-risk students
  const atRiskStudents = students.filter(s => s.academic.overall < 60)

  // Top performers
  const topPerformers = [...students]
    .sort((a, b) => b.academic.overall - a.academic.overall)
    .slice(0, 5)

  // Subject averages for bar chart
  const subjectAvgData = [
    { subject: 'Math', average: classData.subjectAverages.math },
    { subject: 'Science', average: classData.subjectAverages.science },
    { subject: 'English', average: classData.subjectAverages.english },
    { subject: 'Hindi', average: classData.subjectAverages.hindi },
    { subject: 'Social St.', average: classData.subjectAverages.socialStudies },
  ]

  // Sports averages
  const sportsAvgData = [
    { sport: 'Running', average: classData.sportsAverages.running },
    { sport: 'Cricket', average: classData.sportsAverages.cricket },
    { sport: 'Yoga', average: classData.sportsAverages.yoga },
    { sport: 'Kabaddi', average: classData.sportsAverages.kabaddi },
  ]

  // Performance distribution for pie chart
  const perfDistribution = [
    { name: 'Excellent (90+)', value: students.filter(s => s.academic.overall >= 90).length, color: '#10b981' },
    { name: 'Good (75-89)', value: students.filter(s => s.academic.overall >= 75 && s.academic.overall < 90).length, color: '#6366f1' },
    { name: 'Average (60-74)', value: students.filter(s => s.academic.overall >= 60 && s.academic.overall < 75).length, color: '#f59e0b' },
    { name: 'Below 60', value: students.filter(s => s.academic.overall < 60).length, color: '#ef4444' },
  ]

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
  }

  const getSortIndicator = (field) => {
    if (sortBy !== field) return ''
    return sortOrder === 'desc' ? ' ↓' : ' ↑'
  }

  return (
    <div className="teacher-dash">
      {/* Banner */}
      <div className="teacher-banner">
        <div className="banner-bg"></div>
        <div className="container">
          <div className="teacher-banner-content">
            <div>
              <span className="demo-badge">👨‍🏫 Demo Teacher Dashboard</span>
              <h1 className="banner-title">Class {classData.className} Overview</h1>
              <p className="banner-subtitle">
                {classData.totalStudents} students · Academic & Sports performance analysis
              </p>
            </div>
            <div className="quick-stats">
              <div className="quick-stat">
                <span className="quick-stat-value">{classData.totalStudents}</span>
                <span className="quick-stat-label">Students</span>
              </div>
              <div className="quick-stat">
                <span className="quick-stat-value" style={{ color: 'var(--accent-red)' }}>{atRiskStudents.length}</span>
                <span className="quick-stat-label">At Risk</span>
              </div>
              <div className="quick-stat">
                <span className="quick-stat-value" style={{ color: 'var(--accent-green)' }}>{topPerformers.length}</span>
                <span className="quick-stat-label">Top Performers</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container teacher-content">
        {/* Top Row: Subject Averages + Distribution */}
        <div className="dash-row">
          <div className="glass-card dash-card">
            <h3 className="chart-title">📊 Subject-wise Class Average</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={subjectAvgData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', color: '#f8fafc'
                  }}
                />
                <Bar dataKey="average" radius={[6, 6, 0, 0]} name="Class Average">
                  {subjectAvgData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.average >= 75 ? '#10b981' : entry.average >= 60 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card dash-card">
            <h3 className="chart-title">📈 Performance Distribution</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={perfDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {perfDistribution.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', color: '#f8fafc'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weak Topics Heatmap */}
        <div className="glass-card">
          <h3 className="chart-title">🔥 Top Weak Topics Across Class</h3>
          <p className="chart-subtitle">Topics where students struggle the most — prioritize these for remedial teaching</p>
          <div className="weak-topics-grid">
            {classData.topWeakTopics.map((topic, idx) => (
              <div className="weak-topic-card" key={idx}>
                <div className="weak-topic-header">
                  <span className="weak-topic-subject">{topic.subject}</span>
                  <span className="weak-topic-badge">{topic.studentsBelow60} students below 60%</span>
                </div>
                <h4 className="weak-topic-name">{topic.topic}</h4>
                <div className="weak-topic-bar-track">
                  <div
                    className="weak-topic-bar-fill"
                    style={{
                      width: `${topic.avgScore}%`,
                      background: topic.avgScore >= 60 ? 'var(--accent-amber)' : 'var(--accent-red)'
                    }}
                  ></div>
                </div>
                <span className="weak-topic-avg">Class avg: {topic.avgScore}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sports Overview */}
        <div className="glass-card">
          <h3 className="chart-title">🏅 Sports Performance Overview</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={sportsAvgData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis type="category" dataKey="sport" tick={{ fill: '#94a3b8', fontSize: 13 }} width={80} />
              <Tooltip
                contentStyle={{
                  background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px', color: '#f8fafc'
                }}
              />
              <Bar dataKey="average" radius={[0, 6, 6, 0]} fill="#10b981" name="Class Average" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* At-Risk Students */}
        {atRiskStudents.length > 0 && (
          <div className="glass-card at-risk-card">
            <h3 className="chart-title">🚨 At-Risk Students <span className="at-risk-count">{atRiskStudents.length}</span></h3>
            <p className="chart-subtitle">Students scoring below 60% overall — need immediate attention</p>
            <div className="at-risk-list">
              {atRiskStudents.map((s) => (
                <div className="at-risk-item" key={s.id}>
                  <div className="at-risk-avatar" style={{ background: stringToColor(s.name) }}>
                    {getInitials(s.name)}
                  </div>
                  <div className="at-risk-info">
                    <span className="at-risk-name">{s.name}</span>
                    <span className="at-risk-class">Class {s.class} · Roll #{s.rollNo}</span>
                  </div>
                  <div className="at-risk-score" style={{ color: getScoreColor(s.academic.overall) }}>
                    {s.academic.overall}%
                  </div>
                  <div className="at-risk-weak">
                    {s.weakPoints.slice(0, 2).map((wp, i) => (
                      <span className="at-risk-tag" key={i}>{wp}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full Student Table */}
        <div className="glass-card table-card">
          <div className="table-header">
            <h3 className="chart-title">📋 Complete Student Ranking</h3>
            <div className="table-controls">
              <select
                className="table-filter"
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
              >
                <option value="all">All Subjects</option>
                <option value="math">Math</option>
                <option value="science">Science</option>
                <option value="english">English</option>
                <option value="hindi">Hindi</option>
                <option value="socialStudies">Social Studies</option>
              </select>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="student-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th className="sortable" onClick={() => toggleSort('academic.math')}>
                    Math{getSortIndicator('academic.math')}
                  </th>
                  <th className="sortable" onClick={() => toggleSort('academic.science')}>
                    Science{getSortIndicator('academic.science')}
                  </th>
                  <th className="sortable" onClick={() => toggleSort('academic.english')}>
                    English{getSortIndicator('academic.english')}
                  </th>
                  <th className="sortable" onClick={() => toggleSort('academic.hindi')}>
                    Hindi{getSortIndicator('academic.hindi')}
                  </th>
                  <th className="sortable" onClick={() => toggleSort('academic.socialStudies')}>
                    Social St.{getSortIndicator('academic.socialStudies')}
                  </th>
                  <th className="sortable" onClick={() => toggleSort('academic.overall')}>
                    Overall{getSortIndicator('academic.overall')}
                  </th>
                  <th className="sortable" onClick={() => toggleSort('sports.overall')}>
                    Sports{getSortIndicator('sports.overall')}
                  </th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedStudents.map((s, idx) => (
                  <tr key={s.id} className={s.academic.overall < 60 ? 'row-at-risk' : ''}>
                    <td className="rank-cell">{idx + 1}</td>
                    <td>
                      <div className="table-student">
                        <div className="table-avatar" style={{ background: stringToColor(s.name) }}>
                          {getInitials(s.name)}
                        </div>
                        <div>
                          <span className="table-name">{s.name}</span>
                          <span className="table-roll">Roll #{s.rollNo}</span>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: getScoreColor(s.academic.math) }}>{s.academic.math}</td>
                    <td style={{ color: getScoreColor(s.academic.science) }}>{s.academic.science}</td>
                    <td style={{ color: getScoreColor(s.academic.english) }}>{s.academic.english}</td>
                    <td style={{ color: getScoreColor(s.academic.hindi) }}>{s.academic.hindi}</td>
                    <td style={{ color: getScoreColor(s.academic.socialStudies) }}>{s.academic.socialStudies}</td>
                    <td className="overall-cell" style={{ color: getScoreColor(s.academic.overall) }}>
                      {s.academic.overall}%
                    </td>
                    <td style={{ color: getScoreColor(s.sports.overall) }}>{s.sports.overall}%</td>
                    <td>
                      <span className={`status-badge ${s.academic.overall >= 75 ? 'status-good' : s.academic.overall >= 60 ? 'status-avg' : 'status-risk'}`}>
                        {getScoreLabel(s.academic.overall)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DemoTeacherDashboard
