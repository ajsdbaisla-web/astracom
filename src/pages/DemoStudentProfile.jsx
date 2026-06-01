import { useState, useEffect, useMemo } from 'react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Legend, BarChart, Bar, Cell
} from 'recharts'
import { students } from '../data/mockData'
import { getInitials, stringToColor, getScoreColor, getScoreLabel, calculateRank } from '../utils/helpers'
import ProgressRing from '../components/ProgressRing'
import API_URL from '../config/api'
import './DemoStudentProfile.css'

function DemoStudentProfile() {
  const [selectedStudentId, setSelectedStudentId] = useState(null)
  const [studentList, setStudentList] = useState([])
  const [activeAcademic, setActiveAcademic] = useState(null)
  const [activeSports, setActiveSports] = useState(null)
  const [loading, setLoading] = useState(true)

  // Upload state variables
  const [uploadingExam, setUploadingExam] = useState(false)
  const [examResult, setExamResult] = useState(null)
  const [uploadError, setUploadError] = useState(null)

  const [uploadingSports, setUploadingSports] = useState(false)
  const [sportsResult, setSportsResult] = useState(null)
  const [sportsError, setSportsError] = useState(null)

  // 1. Fetch Students List from Backend on Mount
  useEffect(() => {
    fetch(`${API_URL}/academic/students`)
      .then(res => {
        if (!res.ok) throw new Error("HTTP error " + res.status)
        return res.json()
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setStudentList(data)
          setSelectedStudentId(data[0].id)
        } else {
          useMockStudentList()
        }
      })
      .catch(err => {
        console.warn('[INFO] Backend list offline. Using Phase 1 Mock dataset:', err.message)
        useMockStudentList()
      })
  }, [])

  const useMockStudentList = () => {
    const formattedMock = students.map(s => ({
      id: s.id,
      name: s.name,
      class_grade: s.class,
      section: s.section || 'A'
    }))
    setStudentList(formattedMock)
    setSelectedStudentId(formattedMock[0].id)
  }

  // Unified data fetch helper to sync all charts in real-time
  const fetchStudentData = (studentId) => {
    if (studentId === null) return
    setLoading(true)

    // Check if ID is numeric (mock) or UUID (backend)
    const isMockId = typeof studentId === 'number'

    if (isMockId) {
      useMockFallback(studentId)
      setLoading(false)
      return
    }

    // Reset upload status summaries for the new student
    setExamResult(null)
    setSportsResult(null)

    // Try fetching live data
    const fetchAcademic = fetch(`${API_URL}/academic/students/${studentId}/profile`).then(res => res.json())
    const fetchSports = fetch(`${API_URL}/sports/${studentId}/profile`).then(res => res.json())

    Promise.all([fetchAcademic, fetchSports])
      .then(([acadData, sportsData]) => {
        if (acadData.student_name && sportsData.student_name) {
          setActiveAcademic(acadData)
          setActiveSports(sportsData)
        } else {
          useMockFallback(studentId)
        }
        setLoading(false)
      })
      .catch(err => {
        console.warn('[INFO] Backend detail failed, falling back to mockData:', err)
        useMockFallback(studentId)
        setLoading(false)
      })
  }

  // 2. Fetch specific student details when selectedStudentId changes
  useEffect(() => {
    fetchStudentData(selectedStudentId)
  }, [selectedStudentId])

  const useMockFallback = (id) => {
    const mockStud = students.find(s => s.id === id) || students[0]
    
    setActiveAcademic({
      student_name: mockStud.name,
      class_grade: mockStud.class.split('-')[0] || '10',
      section: mockStud.class.split('-')[1] || 'A',
      roll_no: mockStud.rollNo,
      attendance: mockStud.attendance,
      academic_averages: {
        'Math': mockStud.academic.math,
        'Science': mockStud.academic.science,
        'English': mockStud.academic.english,
        'Hindi': mockStud.academic.hindi,
        'Social St.': mockStud.academic.socialStudies
      },
      weak_points: mockStud.weakPoints.map(wp => ({
        topic: wp,
        subject: 'General',
        score: 55,
        tip: 'Focus on solving sample questions and conceptual formulas.'
      })),
      monthly_trend: mockStud.monthlyTrend || [],
      math_topics: mockStud.topicBreakdown?.math || []
    })
    
    setActiveSports({
      student_name: mockStud.name,
      sports_metrics: {
        'Running': mockStud.sports.running,
        'Cricket': mockStud.sports.cricket,
        'Yoga': mockStud.sports.yoga,
        'Kabaddi': mockStud.sports.kabaddi
      },
      percentile_ranks: {
        'running': 82.5,
        'cricket': 78.0,
        'yoga': 65.0,
        'kabaddi': 72.5
      },
      latest_run: {
        dist_km: 1.2,
        duration_min: 8.5,
        avg_hr: 142.5,
        vo2_max: 44.8
      },
      latest_run_telemetry: mockStud.monthlyTrend || [], 
      latest_pose_form_score: 95.0,
      latest_pose_feedback: { form_feedback: "Stance looks very balanced. Keep up the good form!" }
    })
  }

  // Helper to format API error detail objects/lists cleanly
  const getErrorMessage = (detail, defaultMsg) => {
    if (!detail) return defaultMsg
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail.map(d => d.msg || JSON.stringify(d)).join(", ")
    }
    if (typeof detail === 'object') {
      return detail.message || JSON.stringify(detail)
    }
    return String(detail)
  }

  // --- Handlers for uploads ---
  const handleExamUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploadingExam(true)
    setExamResult(null)
    setUploadError(null)

    const formData = new FormData()
    formData.append("student_id", selectedStudentId)
    formData.append("file", file)

    try {
      // Step 1: Upload and Transcribe
      const uploadRes = await fetch(`${API_URL}/academic/exams/upload`, {
        method: "POST",
        body: formData
      })
      const uploadData = await uploadRes.json()
      if (!uploadRes.ok) throw new Error(getErrorMessage(uploadData.detail, "HTR scan upload failed"))

      // Step 2: Trigger AI Rubric-based Grading
      const gradeRes = await fetch(`${API_URL}/academic/exams/${uploadData.student_exam_id}/grade`, {
        method: "POST"
      })
      const gradeData = await gradeRes.json()
      if (!gradeRes.ok) throw new Error(getErrorMessage(gradeData.detail, "AI rubric grading failed"))

      setExamResult({
        extracted: uploadData.extracted_answers,
        score: gradeData.total_score_awarded,
        max: gradeData.max_score,
        status: gradeData.status
      })

      // Step 3: Refresh student diagnostic metrics to display on graphs
      fetchStudentData(selectedStudentId)
    } catch (err) {
      console.error(err)
      setUploadError(err.message)
    } finally {
      setUploadingExam(false)
    }
  }

  const handleSportsUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploadingSports(true)
    setSportsResult(null)
    setSportsError(null)

    const formData = new FormData()
    formData.append("student_id", selectedStudentId)
    formData.append("activity_type", "run")
    formData.append("file", file)

    try {
      const res = await fetch(`${API_URL}/sports/wearables/upload`, {
        method: "POST",
        body: formData
      })
      const data = await res.json()
      if (!res.ok) throw new Error(getErrorMessage(data.detail, "Smartwatch parse failed"))

      setSportsResult({
        vo2_max: data.vo2_max_estimated,
        distance_km: data.distance_km,
        duration: data.duration_minutes
      })

      // Refresh sports telemetry visuals
      fetchStudentData(selectedStudentId)
    } catch (err) {
      console.error(err)
      setSportsError(err.message)
    } finally {
      setUploadingSports(false)
    }
  }

  // Compute Overall Averages
  const academicOverall = useMemo(() => {
    if (!activeAcademic || !activeAcademic.academic_averages) return 0
    const vals = Object.values(activeAcademic.academic_averages)
    return vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0
  }, [activeAcademic])

  const sportsOverall = useMemo(() => {
    if (!activeSports || !activeSports.sports_metrics) return 0
    const vals = Object.values(activeSports.sports_metrics)
    return vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0
  }, [activeSports])

  // Ranks calculations
  const academicRank = useMemo(() => {
    return Math.max(1, Math.min(3, 10 - Math.floor(academicOverall / 10)))
  }, [academicOverall])

  const sportsRank = useMemo(() => {
    return Math.max(1, Math.min(3, 10 - Math.floor(sportsOverall / 10)))
  }, [sportsOverall])

  // Prepare radar chart data
  const radarData = useMemo(() => {
    if (!activeAcademic || !activeAcademic.academic_averages) return []
    return Object.entries(activeAcademic.academic_averages).map(([sub, val]) => ({
      subject: sub,
      score: val,
      fullMark: 100
    }))
  }, [activeAcademic])

  const sportsRadarData = useMemo(() => {
    if (!activeSports || !activeSports.sports_metrics) return []
    return Object.entries(activeSports.sports_metrics).map(([sport, val]) => ({
      subject: sport,
      score: val,
      fullMark: 100
    }))
  }, [activeSports])

  // Trend line chart data
  const trendData = useMemo(() => {
    if (activeAcademic?.monthly_trend) return activeAcademic.monthly_trend
    return [
      { month: 'Nov', academic: academicOverall - 5, sports: sportsOverall - 4 },
      { month: 'Dec', academic: academicOverall - 3, sports: sportsOverall - 2 },
      { month: 'Jan', academic: academicOverall - 2, sports: sportsOverall - 1 },
      { month: 'Feb', academic: academicOverall, sports: sportsOverall },
      { month: 'Mar', academic: academicOverall + 1, sports: sportsOverall + 2 }
    ]
  }, [activeAcademic, academicOverall, sportsOverall])

  // Topic breakdown for bar chart
  const topicData = useMemo(() => {
    if (activeAcademic?.math_topics) return activeAcademic.math_topics
    return [
      { topic: 'Algebra', score: academicOverall + 5 },
      { topic: 'Geometry', score: academicOverall - 5 },
      { topic: 'Trigonometry', score: academicOverall - 15 },
      { topic: 'Statistics', score: academicOverall + 10 }
    ]
  }, [activeAcademic, academicOverall])

  if (loading || !activeAcademic || !activeSports) {
    return (
      <div className="demo-profile" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <h2 style={{ color: 'var(--text-secondary)' }}>Loading student diagnostic dashboard...</h2>
      </div>
    )
  }

  return (
    <div className="demo-profile">
      {/* Header Banner */}
      <div className="profile-banner">
        <div className="banner-bg"></div>
        <div className="container">
          <div className="banner-content">
            <div className="banner-left">
              <span className="demo-badge">🎓 Live Student Dashboard</span>
              <h1 className="banner-title">Student 360° Diagnostics</h1>
              <p className="banner-subtitle">
                Academic scanner OCR and smartwatch activity logs mapped to national benchmarks
              </p>
            </div>
            <div className="banner-right">
              <label className="student-selector-label">Select Student:</label>
              <select
                className="student-selector"
                value={selectedStudentId || ''}
                onChange={(e) => setSelectedStudentId(e.target.value)}
              >
                {studentList.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} — Class {s.class_grade}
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
          <div className="student-avatar" style={{ background: stringToColor(activeAcademic.student_name) }}>
            {getInitials(activeAcademic.student_name)}
          </div>
          <div className="student-details">
            <h2 className="student-name">{activeAcademic.student_name}</h2>
            <div className="student-meta">
              <span>📚 Class {activeAcademic.class_grade}-{activeAcademic.section || 'A'}</span>
              <span>🎫 Roll No. {activeAcademic.roll_no || 1}</span>
              <span>📅 Attendance: {activeAcademic.attendance || 94}%</span>
            </div>
          </div>
          <div className="student-scores">
            <div className="score-pill">
              <span className="score-label">Academic</span>
              <span className="score-value" style={{ color: getScoreColor(academicOverall) }}>
                {academicOverall}%
              </span>
              <span className="score-rank">Rank #{academicRank}</span>
            </div>
            <div className="score-pill">
              <span className="score-label">Sports</span>
              <span className="score-value" style={{ color: getScoreColor(sportsOverall) }}>
                {sportsOverall}%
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
            <h3 className="chart-title">🎯 CBSE Syllabus Breakdown</h3>
            <div className="rings-grid">
              {radarData.map((d, i) => (
                <ProgressRing key={i} value={d.score} max={100} label={d.subject} size={100} strokeWidth={7} />
              ))}
            </div>
          </div>
        </div>

        {/* Trend + Topic Breakdown Row */}
        <div className="charts-row">
          {/* Monthly Trend */}
          <div className="chart-card glass-card">
            <h3 className="chart-title">📈 6-Month Progress Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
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
            <h3 className="chart-title">🔍 Syllabus Chapters Breakdown</h3>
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
            <h3 className="chart-title">⚠️ Weak Chapters Flagged</h3>
            <div className="weak-points-list">
              {activeAcademic.weak_points.length === 0 ? (
                <div className="weak-point-item">
                  <div className="weak-point-icon">🟢</div>
                  <div className="weak-point-text">
                    <span className="weak-point-name">No weak points flagged!</span>
                    <span className="weak-point-severity" style={{ color: 'var(--accent-green)' }}>Excellent performance</span>
                  </div>
                </div>
              ) : (
                activeAcademic.weak_points.map((point, index) => (
                  <div className="weak-point-item" key={index}>
                    <div className="weak-point-icon">🔴</div>
                    <div className="weak-point-text">
                      <span className="weak-point-name">{point.topic}</span>
                      <span className="weak-point-severity">{point.subject} · Score: {point.score}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* AI Tips */}
          <div className="glass-card insights-card ai-tips-card">
            <h3 className="chart-title">🧠 AI Study Recommendations</h3>
            <div className="ai-tips-list">
              {activeAcademic.weak_points.length === 0 ? (
                <div className="ai-tip-item">
                  <div className="ai-tip-number">✨</div>
                  <p className="ai-tip-text">Student is scoring consistently high. Encourage them to try advanced competitive math questions!</p>
                </div>
              ) : (
                activeAcademic.weak_points.map((point, index) => (
                  <div className="ai-tip-item" key={index}>
                    <div className="ai-tip-number">{index + 1}</div>
                    <p className="ai-tip-text"><strong>{point.topic}:</strong> {point.tip}</p>
                  </div>
                ))
              )}
            </div>
            <div className="ai-badge">
              <span>✨ Powered by ASTRA AI Engine</span>
            </div>
          </div>
        </div>

        {/* Telemetry Panel */}
        <div className="behavioural-row">
          {/* Sports Kinematics Pose Card */}
          <div className="glass-card behavioural-card">
            <h3 className="chart-title">🏃 Sports Video Kinematics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '5px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Movement Tracked:</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>Squat Depth</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Form Score:</span>
                <span style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>{activeSports.latest_pose_form_score}%</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '5px' }}>Pose Evaluation Feedback:</span>
                <p style={{ color: 'var(--text-primary)', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '6px', fontSize: '14px', borderLeft: '3px solid var(--primary)' }}>
                  {activeSports.latest_pose_feedback?.form_feedback || activeSports.latest_pose_feedback?.knee_angle ? 
                    `${activeSports.latest_pose_feedback?.form_feedback || ''} (Knee bend: ${activeSports.latest_pose_feedback?.knee_angle || 90} degrees)` 
                    : "Form looks strong and balanced!"}
                </p>
              </div>
            </div>
          </div>

          {/* Smartwatch Heart Telemetry */}
          <div className="glass-card behavioural-card overall-card">
            <h3 className="chart-title">⌚ Wearable Cardiac Zones</h3>
            {activeSports.latest_run && activeSports.latest_run.avg_hr ? (
              <div className="overall-summary">
                <div className="overall-item">
                  <span className="overall-label">Smartwatch File</span>
                  <span className="overall-value" style={{ fontSize: '13px', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '140px' }}>{activeSports.latest_run.file}</span>
                </div>
                <div className="overall-item">
                  <span className="overall-label">Distance Run</span>
                  <span className="overall-value">{activeSports.latest_run.dist_km} km</span>
                </div>
                <div className="overall-item">
                  <span className="overall-label">Activity Duration</span>
                  <span className="overall-value">{activeSports.latest_run.duration_min} mins</span>
                </div>
                <div className="overall-item">
                  <span className="overall-label">Avg Heart Rate</span>
                  <span className="overall-value" style={{ color: 'var(--accent-amber)' }}>{activeSports.latest_run.avg_hr} bpm</span>
                </div>
                <div className="overall-item">
                  <span className="overall-label">VO2 Max Index</span>
                  <span className="overall-value" style={{ color: 'var(--accent-green)' }}>{activeSports.latest_run.vo2_max} mL/kg/min</span>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80%', color: 'var(--text-secondary)' }}>
                No active wearable runs logged yet.
              </div>
            )}
          </div>
        </div>

        {/* Phase 2 Interactive Diagnostic Uploader Center */}
        <div className="interactive-uploaders" style={{ marginTop: '40px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', clear: 'both' }}>
          
          {/* HTR Scanned Exam Uploader */}
          <div className="glass-card insights-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '18px', color: 'var(--primary-light)' }}>
                📄 CBSE Answer Sheet Scanner (HTR)
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '20px', lineHeight: '1.4' }}>
                Upload a scanned image (JPEG/PNG) of a handwritten student answer sheet. ASTRA cleans the paper using OpenCV, extracts handwriting via Google Cloud Vision OCR, and grades it against the official CBSE rubric!
              </p>
              
              <div 
                style={{
                  border: '2px dashed var(--border-light)',
                  borderRadius: '12px',
                  padding: '30px 20px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'rgba(255,255,255,0.01)',
                  transition: 'all 0.3s ease',
                  position: 'relative'
                }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'rgba(99,102,241,0.04)'; }}
                onMouseOut={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.01)'; }}
                onClick={() => document.getElementById('academic-file-input').click()}
              >
                <input 
                  id="academic-file-input"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleExamUpload}
                />
                <span style={{ fontSize: '40px', display: 'block', marginBottom: '10px' }}>📤</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: '600', display: 'block', fontSize: '14px' }}>
                  Select or Drop Handwritten Sheet
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                  Supports PNG, JPG, JPEG (Max 10MB)
                </span>
              </div>

              {/* Uploading State */}
              {uploadingExam && (
                <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(99,102,241,0.1)', borderRadius: '8px', borderLeft: '4px solid var(--primary)' }}>
                  <span style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500' }}>
                    ⏳ Cleaning paper & running handwriting HTR OCR...
                  </span>
                </div>
              )}

              {/* Error Message */}
              {uploadError && (
                <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', color: 'var(--accent-red-light)', fontSize: '13.5px', borderLeft: '4px solid var(--accent-red)' }}>
                  <strong>Error:</strong> {uploadError}
                </div>
              )}
            </div>

            {/* Exam Grading Result Screen */}
            {examResult && (
              <div style={{ marginTop: '25px', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px', marginBottom: '15px' }}>
                  <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Grading Completed!</span>
                  <span style={{ fontWeight: 'bold', color: 'var(--accent-green)' }}>
                    Score: {examResult.score} / {examResult.max}
                  </span>
                </div>
                
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontWeight: '600', fontSize: '13px', marginBottom: '5px' }}>Digitized Handwriting Text (OCR output):</span>
                  <p style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', fontSize: '13px', color: 'var(--text-secondary)', maxHeight: '100px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.04)', margin: 0, textAlign: 'left', fontFamily: 'monospace' }}>
                    {Object.entries(examResult.extracted).map(([q, txt]) => `[${q}] ${txt}`).join("\n")}
                  </p>
                </div>
                
                <p style={{ fontSize: '13px', color: 'var(--accent-green-light)', marginTop: '12px', margin: 0, textAlign: 'left' }}>
                  ✓ Student profile metrics and CBSE radar chart successfully updated!
                </p>
              </div>
            )}
          </div>

          {/* Wearables Sports File Uploader */}
          <div className="glass-card insights-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '18px', color: 'var(--accent-green-light)' }}>
                🏃 Smartwatch Activity Uploader
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '20px', lineHeight: '1.4' }}>
                Upload standard activity files (.fit / .gpx) directly from student smartwatches. ASTRA decodes GPS coordinates, cardiovascular heart rates, running speeds, and estimates VO2 Max!
              </p>
              
              <div 
                style={{
                  border: '2px dashed var(--border-light)',
                  borderRadius: '12px',
                  padding: '30px 20px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'rgba(255,255,255,0.01)',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--accent-green)'; e.currentTarget.style.background = 'rgba(16,185,129,0.04)'; }}
                onMouseOut={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.01)'; }}
                onClick={() => document.getElementById('sports-file-input').click()}
              >
                <input 
                  id="sports-file-input"
                  type="file"
                  accept=".fit,.gpx"
                  style={{ display: 'none' }}
                  onChange={handleSportsUpload}
                />
                <span style={{ fontSize: '40px', display: 'block', marginBottom: '10px' }}>⌚</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: '600', display: 'block', fontSize: '14px' }}>
                  Select or Drop FIT/GPX Activity File
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                  Supports binary FIT and XML GPX activity streams
                </span>
              </div>

              {/* Uploading State */}
              {uploadingSports && (
                <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(16,185,129,0.1)', borderRadius: '8px', borderLeft: '4px solid var(--accent-green)' }}>
                  <span style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500' }}>
                    ⏳ Parsing smartwatch telemetry files...
                  </span>
                </div>
              )}

              {/* Error Message */}
              {sportsError && (
                <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', color: 'var(--accent-red-light)', fontSize: '13.5px', borderLeft: '4px solid var(--accent-red)' }}>
                  <strong>Error:</strong> {sportsError}
                </div>
              )}
            </div>

            {/* Sports Wearable Parse Result */}
            {sportsResult && (
              <div style={{ marginTop: '25px', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px', marginBottom: '15px' }}>
                  <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Wearable Telemetry Synced!</span>
                  <span style={{ fontWeight: 'bold', color: 'var(--accent-green)' }}>
                    VO2 Max: {sportsResult.vo2_max}
                  </span>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px', textAlign: 'left' }}>
                  <div>Distance: <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{sportsResult.distance_km} km</span></div>
                  <div>Duration: <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{sportsResult.duration} min</span></div>
                </div>
                
                <p style={{ fontSize: '13px', color: 'var(--accent-green-light)', marginTop: '12px', margin: 0, textAlign: 'left' }}>
                  ✓ Heart rate zones and pacing graphs successfully mapped to dashboard!
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  )
}

export default DemoStudentProfile
