import { useState, useEffect, useMemo } from 'react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Legend, BarChart, Bar, Cell
} from 'recharts'
import { students } from '../data/mockData'
import { getInitials, stringToColor, getScoreColor } from '../utils/helpers'
import {
  resolveStudentListIndex,
  mergeAcademicProfile,
  mergeSportsProfile,
  buildDemoAcademicProfile,
  buildDemoSportsProfile,
} from '../utils/studentProfile'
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
  const [questionPaperFile, setQuestionPaperFile] = useState(null)
  const [answerSheetFile, setAnswerSheetFile] = useState(null)
  const [showRemedialModal, setShowRemedialModal] = useState(false)

  const [uploadingSports, setUploadingSports] = useState(false)
  const [sportsResult, setSportsResult] = useState(null)
  const [sportsError, setSportsError] = useState(null)

  // Remedial solutions (Gemini 2.5 Flash)
  const [remedialSolutions, setRemedialSolutions] = useState([])
  const [remedialLoading, setRemedialLoading] = useState(false)
  const [generatingRemedial, setGeneratingRemedial] = useState(false)
  const [remedialError, setRemedialError] = useState(null)
  const [liveRemedial, setLiveRemedial] = useState(null)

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

  const applyStudentProfiles = (studentId, acadData = {}, sportsData = {}) => {
    const studentInfo = studentList.find((s) => String(s.id) === String(studentId)) || { id: studentId }
    const listIndex = resolveStudentListIndex(studentId, studentList)

    setActiveAcademic(mergeAcademicProfile(acadData, studentInfo, listIndex))
    setActiveSports(mergeSportsProfile(sportsData, studentInfo, listIndex))
  }

  const fetchStudentData = async (studentId) => {
    if (studentId === null || studentId === undefined) return
    setLoading(true)
    setExamResult(null)
    setSportsResult(null)

    const studentInfo = studentList.find((s) => String(s.id) === String(studentId)) || { id: studentId }
    const listIndex = resolveStudentListIndex(studentId, studentList)
    const useOfflineOnly = studentList.length > 0 && String(studentId).startsWith('mock-')

    if (useOfflineOnly) {
      setActiveAcademic(buildDemoAcademicProfile(studentInfo, listIndex))
      setActiveSports(buildDemoSportsProfile(studentInfo, listIndex))
      setLoading(false)
      return
    }

    try {
      const [acadRes, sportsRes] = await Promise.all([
        fetch(`${API_URL}/academic/students/${studentId}/profile`),
        fetch(`${API_URL}/sports/${studentId}/profile`),
      ])
      const acadData = acadRes.ok ? await acadRes.json() : {}
      const sportsData = sportsRes.ok ? await sportsRes.json() : {}
      applyStudentProfiles(studentId, acadData, sportsData)
    } catch (err) {
      console.warn('[INFO] Backend detail failed, using per-student demo profile:', err)
      applyStudentProfiles(studentId, {}, {})
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedStudentId !== null) {
      setLiveRemedial(null)
      fetchStudentData(selectedStudentId)
      fetchRemedialSolutions(selectedStudentId)
    }
  }, [selectedStudentId, studentList])

  const fetchRemedialSolutions = async (studentId) => {
    if (!studentId) return
    setRemedialLoading(true)
    setRemedialError(null)
    try {
      const res = await fetch(`${API_URL}/academic/students/${studentId}/remedial`)
      if (!res.ok) throw new Error('Could not load remedial solutions')
      const data = await res.json()
      setRemedialSolutions(data.solutions || [])
    } catch (err) {
      setRemedialSolutions([])
      setRemedialError(err.message)
    } finally {
      setRemedialLoading(false)
    }
  }

  const handleGenerateRemedial = async () => {
    if (!selectedStudentId) return
    setGeneratingRemedial(true)
    setRemedialError(null)
    setLiveRemedial(null)

    const weakSubject = activeAcademic?.weak_points?.[0]?.subject || 'Science'

    try {
      const res = await fetch(
        `${API_URL}/academic/students/${selectedStudentId}/remedial/generate?subject_name=${encodeURIComponent(weakSubject)}`,
        { method: 'POST' }
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Remedial generation failed')

      setLiveRemedial({
        content: data.handout,
        model: data.model || 'gemini-2.5-flash',
        aiEnabled: data.ai_enabled,
        weakTopics: data.weak_topics || [],
      })
    } catch (err) {
      setRemedialError(err.message)
    } finally {
      setGeneratingRemedial(false)
    }
  }

  const approvedRemedial = remedialSolutions.filter((s) => s.status === 'approved' && s.content)
  const pendingRemedial = remedialSolutions.filter((s) => s.status === 'pending')
  const displayRemedialContent = liveRemedial?.content
    || approvedRemedial[0]?.content
    || null
  const displayRemedialModel = liveRemedial?.model
    || (approvedRemedial.length ? 'gemini-2.5-flash' : null)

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

  // --- File format validation ---
  const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/bmp', 'image/tiff', 'image/webp', 'application/pdf']
  const MAX_FILE_SIZE = 25 * 1024 * 1024 // 25 MB

  const getFileExtLabel = (file) => {
    if (!file) return ''
    const ext = file.name.split('.').pop().toUpperCase()
    return ext
  }

  const validateFile = (file, label) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error(`${label}: Unsupported format "${file.type}". Use PNG, JPEG, or PDF.`)
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`${label}: File too large (${(file.size / (1024*1024)).toFixed(1)}MB). Maximum 25MB allowed.`)
    }
  }

  // --- Handlers for uploads ---
  const handleAnswerSheetSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      validateFile(file, 'Answer Sheet')
      setAnswerSheetFile(file)
      setUploadError(null)
    } catch (err) {
      setUploadError(err.message)
      setAnswerSheetFile(null)
    }
  }

  const handleQuestionPaperSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      validateFile(file, 'Question Paper')
      setQuestionPaperFile(file)
      setUploadError(null)
    } catch (err) {
      setUploadError(err.message)
      setQuestionPaperFile(null)
    }
  }

  const handleExamSubmit = async () => {
    if (!answerSheetFile) {
      setUploadError('Please select an answer sheet file to upload.')
      return
    }

    setUploadingExam(true)
    setExamResult(null)
    setUploadError(null)

    const formData = new FormData()
    formData.append("student_id", selectedStudentId)
    formData.append("file", answerSheetFile)
    if (questionPaperFile) {
      formData.append("question_paper", questionPaperFile)
    }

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
        status: gradeData.status,
        fileType: uploadData.file_type,
        fileSizeKb: uploadData.file_size_kb,
        ocrEngine: uploadData.ocr_engine || 'demo',
        visionEnabled: uploadData.vision_enabled || false,
        questionPaperText: uploadData.question_paper_extracted || null,
        insightId: gradeData.insight_id || null,
        insightStatus: gradeData.insight_status || 'pending',
        remedialHandout: gradeData.ai_draft_text || gradeData.remedial_handout || null,
        remedialModel: gradeData.remedial_model || 'gemini-2.5-flash',
        remedialAiEnabled: gradeData.remedial_ai_enabled || false,
      })

      fetchRemedialSolutions(selectedStudentId)

      // Step 3: Refresh student diagnostic metrics
      fetchStudentData(selectedStudentId)
      // Reset file selections after successful upload
      setAnswerSheetFile(null)
      setQuestionPaperFile(null)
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
              <span className="demo-badge">Student demo</span>
              <h1 className="banner-title">Your learning snapshot</h1>
              <p className="banner-subtitle">
                Pick a student to see their scores, weak chapters, and upload a test for AI grading.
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

      <div className="container profile-content" key={selectedStudentId}>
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
            <h3 className="chart-title">Academic scores</h3>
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
            <h3 className="chart-title">Sports scores</h3>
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

        {/* Trend + Topic Breakdown Row */}
        <div className="charts-row">
          {/* Monthly Trend */}
          <div className="chart-card glass-card">
            <h3 className="chart-title">6-month progress</h3>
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
            <h3 className="chart-title">Math chapters</h3>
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
            <h3 className="chart-title">Weak chapters</h3>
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
            <h3 className="chart-title">Study recommendations</h3>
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
              <span>Powered by Gemini 2.5 Flash</span>
            </div>
          </div>
        </div>

        {/* Remedial Solutions — Gemini 2.5 Flash */}
        <div className="glass-card remedial-section">
          <div className="remedial-section-header">
            <div>
              <h3 className="chart-title">Remedial solutions</h3>
              <p className="chart-subtitle">
                Personalized study guide based on your weak chapters, generated by Gemini 2.5 Flash.
              </p>
            </div>
            <button
              type="button"
              className="btn-primary remedial-generate-btn"
              onClick={handleGenerateRemedial}
              disabled={generatingRemedial || !selectedStudentId}
            >
              {generatingRemedial ? 'Generating...' : 'Generate my guide'}
            </button>
          </div>

          {remedialLoading && (
            <p className="remedial-status">Loading your remedial history...</p>
          )}

          {remedialError && (
            <p className="remedial-error">{remedialError}</p>
          )}

          {pendingRemedial.length > 0 && !displayRemedialContent && (
            <div className="remedial-pending-notice">
              <strong>{pendingRemedial.length} draft(s) awaiting teacher approval.</strong>
              <p>Your teacher will publish the final guide after review. You can still generate a preview below.</p>
            </div>
          )}

          {displayRemedialContent ? (
            <div className="remedial-content-box">
              <div className="remedial-meta">
                <span className="remedial-model-badge">
                  {displayRemedialModel === 'demo' ? 'Demo mode' : `Gemini · ${displayRemedialModel || '2.5-flash'}`}
                </span>
                {liveRemedial?.weakTopics?.length > 0 && (
                  <span className="remedial-topics">
                    Focus: {liveRemedial.weakTopics.join(', ')}
                  </span>
                )}
              </div>
              <pre className="remedial-markdown">{displayRemedialContent}</pre>
              <button
                type="button"
                className="btn-secondary remedial-expand-btn"
                onClick={() => setShowRemedialModal(true)}
              >
                Open full guide
              </button>
            </div>
          ) : (
            !remedialLoading && (
              <p className="remedial-status">
                No published guide yet. Click &quot;Generate my guide&quot; to create one from your weak chapters.
              </p>
            )
          )}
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
          
          {/* HTR Scanned Exam Uploader — Dual Zone */}
          <div className="glass-card insights-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '18px', color: 'var(--primary-light)' }}>
                📄 CBSE Exam Scanner & AI Grader
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '16px', lineHeight: '1.4' }}>
                Upload the question paper and student's handwritten answer sheet. ASTRA reads handwriting via OCR, matches it against the question paper, and grades using AI.
              </p>

              {/* Format badges */}
              <div style={{ display: 'flex', gap: '6px', marginBottom: '18px', flexWrap: 'wrap' }}>
                {['PNG', 'JPG', 'JPEG', 'PDF', 'BMP', 'TIFF', 'WebP'].map(fmt => (
                  <span key={fmt} style={{
                    padding: '3px 10px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: '700',
                    background: fmt === 'PDF' ? 'rgba(239,68,68,0.15)' : 'rgba(99,102,241,0.12)',
                    color: fmt === 'PDF' ? '#fca5a5' : 'var(--primary-light)',
                    border: `1px solid ${fmt === 'PDF' ? 'rgba(239,68,68,0.25)' : 'rgba(99,102,241,0.2)'}`,
                    letterSpacing: '0.5px'
                  }}>
                    {fmt}
                  </span>
                ))}
                <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', background: 'rgba(16,185,129,0.12)', color: 'var(--accent-green-light)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  Max 25 MB
                </span>
              </div>

              {/* Two-zone upload grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                
                {/* Zone 1: Question Paper (Optional) */}
                <div
                  style={{
                    border: `2px dashed ${questionPaperFile ? 'var(--accent-green)' : 'rgba(255,255,255,0.08)'}`,
                    borderRadius: '12px',
                    padding: '20px 14px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: questionPaperFile ? 'rgba(16,185,129,0.05)' : 'rgba(255,255,255,0.01)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => { if (!questionPaperFile) { e.currentTarget.style.borderColor = 'var(--amber)'; e.currentTarget.style.background = 'rgba(245,158,11,0.04)'; }}}
                  onMouseOut={(e) => { if (!questionPaperFile) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.background = 'rgba(255,255,255,0.01)'; }}}
                  onClick={() => document.getElementById('question-paper-input').click()}
                >
                  <input
                    id="question-paper-input"
                    type="file"
                    accept="image/*,.pdf"
                    style={{ display: 'none' }}
                    onChange={handleQuestionPaperSelect}
                  />
                  <span style={{ fontSize: '28px', display: 'block', marginBottom: '8px' }}>
                    {questionPaperFile ? '✅' : '📋'}
                  </span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: '600', display: 'block', fontSize: '13px' }}>
                    {questionPaperFile ? questionPaperFile.name : 'Question Paper'}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginTop: '4px' }}>
                    {questionPaperFile 
                      ? `${getFileExtLabel(questionPaperFile)} • ${(questionPaperFile.size / 1024).toFixed(0)} KB`
                      : 'Optional — Helps AI grade more accurately'
                    }
                  </span>
                </div>

                {/* Zone 2: Answer Sheet (Required) */}
                <div
                  style={{
                    border: `2px dashed ${answerSheetFile ? 'var(--accent-green)' : 'var(--border-light)'}`,
                    borderRadius: '12px',
                    padding: '20px 14px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: answerSheetFile ? 'rgba(16,185,129,0.05)' : 'rgba(255,255,255,0.01)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => { if (!answerSheetFile) { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'rgba(99,102,241,0.04)'; }}}
                  onMouseOut={(e) => { if (!answerSheetFile) { e.currentTarget.style.borderColor = 'var(--border-light)'; e.currentTarget.style.background = 'rgba(255,255,255,0.01)'; }}}
                  onClick={() => document.getElementById('academic-file-input').click()}
                >
                  <input
                    id="academic-file-input"
                    type="file"
                    accept="image/*,.pdf"
                    style={{ display: 'none' }}
                    onChange={handleAnswerSheetSelect}
                  />
                  <span style={{ fontSize: '28px', display: 'block', marginBottom: '8px' }}>
                    {answerSheetFile ? '✅' : '📝'}
                  </span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: '600', display: 'block', fontSize: '13px' }}>
                    {answerSheetFile ? answerSheetFile.name : 'Answer Sheet *'}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginTop: '4px' }}>
                    {answerSheetFile
                      ? `${getFileExtLabel(answerSheetFile)} • ${(answerSheetFile.size / 1024).toFixed(0)} KB`
                      : 'Required — Student\'s handwritten answers'
                    }
                  </span>
                </div>
              </div>

              {/* Submit button */}
              <button
                onClick={handleExamSubmit}
                disabled={!answerSheetFile || uploadingExam}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: (!answerSheetFile || uploadingExam) ? 'not-allowed' : 'pointer',
                  fontWeight: '700',
                  fontSize: '14px',
                  background: (!answerSheetFile || uploadingExam)
                    ? 'rgba(255,255,255,0.05)'
                    : 'linear-gradient(135deg, var(--primary), var(--primary-light))',
                  color: (!answerSheetFile || uploadingExam) ? 'var(--text-muted)' : '#fff',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {uploadingExam ? (
                  <>⏳ Processing — Cleaning, OCR, AI Grading...</>
                ) : (
                  <>🚀 Upload & Grade{questionPaperFile ? ' (with Question Paper)' : ''}</>
                )}
              </button>

              {/* Error Message */}
              {uploadError && (
                <div style={{ marginTop: '14px', padding: '12px 15px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', color: 'var(--accent-red-light)', fontSize: '13px', borderLeft: '4px solid var(--accent-red)' }}>
                  <strong>Error:</strong> {uploadError}
                </div>
              )}
            </div>

            {/* Exam Grading Result Screen */}
            {examResult && (
              <div style={{ marginTop: '20px', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px', marginBottom: '15px' }}>
                  <div>
                    <span style={{ fontWeight: 'bold', color: 'var(--text-primary)', display: 'block' }}>✨ Grading Completed!</span>
                    {examResult.fileType && (
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Format: {examResult.fileType.toUpperCase()} • Size: {examResult.fileSizeKb} KB
                        {' • '}OCR: {examResult.visionEnabled ? 'Google Cloud Vision' : 'Demo mode'}
                      </span>
                    )}
                  </div>
                  <span style={{
                    fontWeight: 'bold',
                    fontSize: '18px',
                    color: 'var(--accent-green)',
                    background: 'rgba(16,185,129,0.1)',
                    padding: '6px 16px',
                    borderRadius: '20px'
                  }}>
                    {examResult.score} / {examResult.max}
                  </span>
                </div>
                
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontWeight: '600', fontSize: '13px', marginBottom: '5px' }}>Digitized Handwriting (OCR):</span>
                  <p style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', fontSize: '13px', color: 'var(--text-secondary)', maxHeight: '100px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.04)', margin: 0, textAlign: 'left', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                    {Object.entries(examResult.extracted).map(([q, txt]) => `[${q}] ${txt}`).join("\n")}
                  </p>
                </div>

                {/* Show question paper extraction if available */}
                {examResult.questionPaperText && (
                  <div style={{ marginTop: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'block', fontWeight: '600', fontSize: '13px', marginBottom: '5px' }}>📋 Question Paper (Extracted):</span>
                    <p style={{ background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: '6px', fontSize: '12px', color: 'var(--text-muted)', maxHeight: '80px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.04)', margin: 0, textAlign: 'left', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                      {examResult.questionPaperText}
                    </p>
                  </div>
                )}
                
                {examResult?.remedialHandout && (
                  <div style={{ marginTop: '15px' }}>
                    <button 
                      type="button"
                      className="btn-primary" 
                      style={{ width: '100%', padding: '10px', fontSize: '13px' }}
                      onClick={() => setShowRemedialModal(true)}
                    >
                      View remedial guide ({examResult.remedialModel || 'Gemini 2.5 Flash'})
                    </button>
                  </div>
                )}
                
                <p style={{ fontSize: '13px', color: 'var(--accent-green-light)', marginTop: '12px', margin: 0, textAlign: 'left' }}>
                  ✓ Student profile metrics, CBSE radar chart, and AI study booklet updated!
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

      {/* AI Handout Generator Visual Overlay */}
      {showRemedialModal && (displayRemedialContent || examResult?.remedialHandout) && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(10, 10, 15, 0.95)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '800px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            padding: '30px',
            border: '1px solid var(--primary-light)',
            boxShadow: 'var(--shadow-glow)',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px', marginBottom: '20px' }}>
              <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '20px' }}>
                Remedial Solution Guide
                {examResult?.remedialModel && (
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: 10 }}>
                    ({examResult.remedialModel})
                  </span>
                )}
              </h2>
              <button 
                style={{ background: 'transparent', border: 'none', color: 'var(--accent-red-light)', fontSize: '24px', cursor: 'pointer' }}
                onClick={() => setShowRemedialModal(false)}
              >
                ✕
              </button>
            </div>
            
            <div style={{ textAlign: 'left', color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '14.5px', overflowY: 'auto', maxHeight: '60vh', paddingRight: '10px' }}>
              <pre style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                margin: 0
              }}>
                {displayRemedialContent || examResult?.remedialHandout}
              </pre>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px', marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
              <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => window.print()}>
                🖨️ Print Booklet
              </button>
              <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => setShowRemedialModal(false)}>
                Close Booklet
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
      </div>
    </div>
  )
}

export default DemoStudentProfile
