import { useState, useEffect, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, LineChart, Line, Legend, PieChart, Pie
} from 'recharts'
import { students as mockStudents, classData as mockClassData } from '../data/mockData'
import { getInitials, stringToColor, getScoreColor, getScoreLabel } from '../utils/helpers'
import API_URL from '../config/api'
import './DemoTeacherDashboard.css'

function DemoTeacherDashboard() {
  // Navigation & View state
  const [activeView, setActiveView] = useState('classList') // 'classList', 'inbox', or 'studentProfile'
  const [selectedStudentId, setSelectedStudentId] = useState(null)

  // School registry states
  const [schoolsList, setSchoolsList] = useState([])
  const [selectedSchoolId, setSelectedSchoolId] = useState(null)
  
  // Dashboard & Student Management states
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [newStudentName, setNewStudentName] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  // Teacher notes state (persisted to localStorage)
  const [teacherNotes, setTeacherNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('astra_teacher_notes')
      return saved ? JSON.parse(saved) : {}
    } catch (e) {
      return {}
    }
  })

  // Sort and filter states
  const [sortBy, setSortBy] = useState('academic.science')
  const [sortOrder, setSortOrder] = useState('desc')

  // Handout overlay states
  const [handoutContent, setHandoutContent] = useState(null)
  const [generatingHandout, setGeneratingHandout] = useState(false)
  const [handoutTitle, setHandoutTitle] = useState('')

  // Teacher approval inbox
  const [pendingInsights, setPendingInsights] = useState([])
  const [inboxLoading, setInboxLoading] = useState(false)
  const [selectedInsight, setSelectedInsight] = useState(null)
  const [reviewText, setReviewText] = useState('')
  const [insightActionLoading, setInsightActionLoading] = useState(false)

  // 1. Fetch schools list on mount
  useEffect(() => {
    fetch(`${API_URL}/academic/schools`)
      .then(res => {
        if (!res.ok) throw new Error("HTTP " + res.status)
        return res.json()
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setSchoolsList(data)
          setSelectedSchoolId(data[0].id)
        } else {
          useMockSchoolsList()
        }
      })
      .catch(err => {
        console.warn('[INFO] Backend list offline. Using Mock schools registry:', err.message)
        useMockSchoolsList()
      })
  }, [])

  const useMockSchoolsList = () => {
    const mockSchools = [
      { id: 'mock-cbse', name: "Delhi Public School, Pune", board: "CBSE" },
      { id: 'mock-icse', name: "St. Mary's Academy, Pune", board: "ICSE" },
      { id: 'mock-up', name: "UP Inter College, Lucknow", board: "UP Board" }
    ]
    setSchoolsList(mockSchools)
    setSelectedSchoolId(mockSchools[0].id)
  }

  // 2. Fetch specific board dashboard aggregates
  const fetchDashboardData = (schoolId) => {
    if (!schoolId) return
    setLoading(true)

    const isMock = schoolId.startsWith('mock-')

    if (isMock) {
      useMockDashboardFallback(schoolId)
      setLoading(false)
      return
    }

    fetch(`${API_URL}/academic/teachers/dashboard/${schoolId}`)
      .then(res => res.json())
      .then(data => {
        if (data.className) {
          setDashboardData(data)
        } else {
          useMockDashboardFallback(schoolId)
        }
        setLoading(false)
      })
      .catch(err => {
        console.warn('[INFO] Backend dashboard failed. Falling back to mock:', err.message)
        useMockDashboardFallback(schoolId)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchDashboardData(selectedSchoolId)
  }, [selectedSchoolId])

  const fetchPendingInsights = () => {
    setInboxLoading(true)
    fetch(`${API_URL}/academic/insights/pending`)
      .then(res => res.ok ? res.json() : [])
      .then(data => setPendingInsights(Array.isArray(data) ? data : []))
      .catch(() => setPendingInsights([]))
      .finally(() => setInboxLoading(false))
  }

  useEffect(() => {
    fetchPendingInsights()
  }, [])

  const openInsightReview = (insight) => {
    setSelectedInsight(insight)
    setReviewText(insight.ai_draft_text || '')
    setActiveView('inbox')
  }

  const handleApproveInsight = async () => {
    if (!selectedInsight) return
    setInsightActionLoading(true)
    try {
      const res = await fetch(`${API_URL}/academic/insights/${selectedInsight.id}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ final_published_text: reviewText }),
      })
      if (!res.ok) throw new Error('Failed to approve insight')
      setSelectedInsight(null)
      setReviewText('')
      fetchPendingInsights()
      if (activeView === 'inbox' && pendingInsights.length <= 1) {
        setActiveView('classList')
      }
    } catch (err) {
      alert(err.message)
    } finally {
      setInsightActionLoading(false)
    }
  }

  const handleRejectInsight = async (insightId) => {
    setInsightActionLoading(true)
    try {
      const res = await fetch(`${API_URL}/academic/insights/${insightId}/reject`, { method: 'PATCH' })
      if (!res.ok) throw new Error('Failed to reject insight')
      if (selectedInsight?.id === insightId) {
        setSelectedInsight(null)
        setReviewText('')
      }
      fetchPendingInsights()
    } catch (err) {
      alert(err.message)
    } finally {
      setInsightActionLoading(false)
    }
  }

  const useMockDashboardFallback = (schoolId) => {
    const selectedSchool = schoolsList.find(s => s.id === schoolId) || schoolsList[0]
    const boardName = selectedSchool ? selectedSchool.board : 'CBSE'

    // Format Phase 1 dataset
    setDashboardData({
      className: `${boardName} Class 10`,
      totalStudents: mockClassData.totalStudents,
      subjectAverages: {
        'Mathematics': mockClassData.subjectAverages.math,
        'Science': mockClassData.subjectAverages.science,
        'English': mockClassData.subjectAverages.english,
        'Social Studies': mockClassData.subjectAverages.socialStudies
      },
      sportsAverages: {
        'Running': mockClassData.sportsAverages.running,
        'Cricket': mockClassData.sportsAverages.cricket,
        'Yoga': mockClassData.sportsAverages.yoga,
        'Kabaddi': mockClassData.sportsAverages.kabaddi
      },
      topWeakTopics: mockClassData.topWeakTopics.map(t => ({
        topic: t.topic,
        subject: t.subject,
        avgScore: t.avgScore,
        studentsBelow60: t.studentsBelow60
      })),
      atRiskStudents: mockStudents
        .filter(s => s.academic.overall < 60)
        .map(s => ({
          id: s.id.toString(),
          name: s.name,
          class: s.class,
          rollNo: s.rollNo,
          score: s.academic.overall,
          weakPoints: s.weakPoints
        })),
      students: mockStudents.map(s => ({
        id: s.id.toString(),
        name: s.name,
        rollNo: s.rollNo,
        class: s.class,
        academic: {
          math: s.academic.math,
          science: s.academic.science,
          english: s.academic.english,
          socialStudies: s.academic.socialStudies,
          overall: s.academic.overall
        },
        sports: {
          overall: s.sports.overall
        },
        weakPoints: s.weakPoints.slice(0, 2)
      }))
    })
  }

  // --- Student CRUD Operations ---
  const handleAddStudent = async (e) => {
    e.preventDefault()
    if (!newStudentName.trim()) return

    setActionLoading(true)
    const isMock = selectedSchoolId.startsWith('mock-')

    if (isMock) {
      // Offline local append
      const nextId = (Math.max(...dashboardData.students.map(s => parseInt(s.id) || 0)) + 1).toString()
      const newStudent = {
        id: nextId,
        name: newStudentName,
        rollNo: dashboardData.students.length + 1,
        class: dashboardData.className.split(' ')[1] || '10-A',
        academic: {
          math: 72.0,
          science: 75.0, // Default passing average grade
          english: 70.0,
          socialStudies: 74.0,
          overall: 72.8
        },
        sports: {
          overall: 73.0
        },
        weakPoints: ['Trigonometry', 'Grammar']
      }
      
      setDashboardData(prev => ({
        ...prev,
        students: [newStudent, ...prev.students],
        totalStudents: prev.totalStudents + 1
      }))
      setNewStudentName('')
      setActionLoading(false)
      return
    }

    try {
      const response = await fetch(`${API_URL}/academic/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newStudentName,
          school_id: selectedSchoolId,
          class_grade: '10',
          section: 'A'
        })
      })

      if (!response.ok) throw new Error("Failed to add student")
      
      setNewStudentName('')
      // Refresh database records
      fetchDashboardData(selectedSchoolId)
    } catch (err) {
      console.error(err)
      alert("Error adding student: " + err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleRemoveStudent = async (studentId) => {
    if (!confirm("Are you sure you want to remove this student?")) return

    setActionLoading(true)
    const isMock = selectedSchoolId.startsWith('mock-')

    if (isMock) {
      // Offline local delete
      setDashboardData(prev => ({
        ...prev,
        students: prev.students.filter(s => s.id !== studentId),
        totalStudents: Math.max(0, prev.totalStudents - 1)
      }))
      setActionLoading(false)
      return
    }

    try {
      const response = await fetch(`${API_URL}/academic/students/${studentId}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error("Failed to delete student")
      
      // Refresh database records
      fetchDashboardData(selectedSchoolId)
    } catch (err) {
      console.error(err)
      alert("Error removing student: " + err.message)
    } finally {
      setActionLoading(false)
    }
  }

  // --- Save Teacher Notes ---
  const handleSaveNotes = (studentId, notes) => {
    const updated = { ...teacherNotes, [studentId]: notes }
    setTeacherNotes(updated)
    localStorage.setItem('astra_teacher_notes', JSON.stringify(updated))
    alert('Teacher intervention report notes updated successfully! 📝')
  }

  // --- Handout Generation Handlers ---
  const handleGenerateClassHandout = async () => {
    setGeneratingHandout(true)
    setHandoutContent(null)
    setHandoutTitle(`📘 Class Remedial Handout — Science (${dashboardData.className})`)
    
    try {
      const res = await fetch(`${API_URL}/academic/remedial/class/mock-exam-uuid`, {
        method: "POST"
      })
      const data = await res.json()
      setHandoutContent(data.handout)
    } catch (err) {
      console.warn("AI Handout failed. Loading template...", err)
      setHandoutContent(`
# 📘 Class Remedial Study Handout: Science (${dashboardData.className})

## 🔍 Diagnostic Summary
Based on our class-wide scanned paper diagnostics, the students struggle with **Acids, Bases, and Salts** (specifically pH value calculations and chemical reactions).

## 💡 Simplified Concept Refreshers
Think of pH like a temperature scale for electrical acidity:
*   **pH < 7** is Acidic (lemon juice, vinegar).
*   **pH = 7** is Neutral (pure water).
*   **pH > 7** is Alkaline/Basic (soap, bleach).

## 📝 Worked Chemical Reactions
*Neutralization Reaction:*
$$\text{Acid} + \text{Base} \implies \text{Salt} + \text{Water}$$
$$\text{HCl} + \text{NaOH} \implies \text{NaCl} + \text{H}_2\text{O}$$
      `)
    } finally {
      setGeneratingHandout(false)
    }
  }

  const handleGenerateStudentHandout = async (student) => {
    setGeneratingHandout(true)
    setHandoutContent(null)
    setHandoutTitle(`🧠 AI Personal Learning Booklet — ${student.name}`)
    
    try {
      const res = await fetch(`${API_URL}/academic/remedial/student/${student.id}`, {
        method: "POST"
      })
      const data = await res.json()
      setHandoutContent(data.handout)
    } catch (err) {
      console.warn("AI Student Handout failed. Loading template...", err)
      setHandoutContent(`
# 🌟 Personalized Learning Guide for ${student.name}

## 🤝 Mentor's Note
Dear ${student.name},
You are doing an excellent job with Science formulas! We noticed you got slightly stuck on coordinate geometries. Don't worry, let's practice this together!

## 💡 Your Personalized Visual Analogies
Think of coordinate geometry like mapping coordinates in a graph game...
      `)
    } finally {
      setGeneratingHandout(false)
    }
  }

  // --- Computed Analytics Metrics ---
  const classScienceAverage = useMemo(() => {
    if (!dashboardData || !dashboardData.students.length) return 75.0
    const total = dashboardData.students.reduce((sum, s) => sum + (s.academic.science || 75.0), 0)
    return roundToDecimal(total / dashboardData.students.length, 1)
  }, [dashboardData])

  const atRiskScienceCount = useMemo(() => {
    if (!dashboardData) return 0
    return dashboardData.students.filter(s => (s.academic.science || 75.0) < 60.0).length
  }, [dashboardData])

  // Sorting and list preparation
  const sortedStudents = useMemo(() => {
    if (!dashboardData) return []
    return [...dashboardData.students].sort((a, b) => {
      const aVal = sortBy.split('.').reduce((obj, key) => obj[key], a)
      const bVal = sortBy.split('.').reduce((obj, key) => obj[key], b)
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal
    })
  }, [dashboardData, sortBy, sortOrder])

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

  // Helper helper
  function roundToDecimal(num, decimals) {
    const factor = Math.pow(10, decimals)
    return Math.round(num * factor) / factor
  }

  // Get active student object for profile drill-down
  const activeStudent = useMemo(() => {
    if (!dashboardData || !selectedStudentId) return null
    return dashboardData.students.find(s => s.id === selectedStudentId) || null
  }, [dashboardData, selectedStudentId])

  // Generate grade trend data for the active student
  const studentTrendData = useMemo(() => {
    if (!activeStudent) return []
    const baseScore = activeStudent.academic.science || 75.0
    return [
      { month: 'Nov', score: Math.max(30, baseScore - 12), average: classScienceAverage },
      { month: 'Dec', score: Math.max(35, baseScore - 8), average: classScienceAverage },
      { month: 'Jan', score: Math.max(40, baseScore - 5), average: classScienceAverage },
      { month: 'Feb', score: Math.max(45, baseScore - 2), average: classScienceAverage },
      { month: 'Mar', score: Math.max(45, baseScore), average: classScienceAverage },
      { month: 'Apr', score: Math.min(100, baseScore + 3), average: classScienceAverage },
    ]
  }, [activeStudent, classScienceAverage])

  // Generate subject comparison dataset
  const subjectBreakdownData = useMemo(() => {
    if (!activeStudent) return []
    const ac = activeStudent.academic
    return [
      { subject: 'Math', score: ac.math || 75.0 },
      { subject: 'Science', score: ac.science || 75.0 },
      { subject: 'English', score: ac.english || 75.0 },
      { subject: 'Social Studies', score: ac.socialStudies || 75.0 }
    ]
  }, [activeStudent])

  // Dynamic attendance based on student roll number
  const getAttendanceForStudent = (student) => {
    const roll = parseInt(student.rollNo) || 1
    return 95 - (roll % 12) + 0.5
  }

  // Last assignment calculation
  const getLastAssignmentStatus = (student) => {
    const score = student.academic.science || 75.0
    if (score >= 90) return 'Science Midterm - Submitted (A+)'
    if (score >= 75) return 'Science Midterm - Submitted (A)'
    if (score >= 60) return 'Science Midterm - Submitted (B)'
    return 'Science Midterm - Late/Struggling'
  }

  if (loading || !dashboardData) {
    return (
      <div className="teacher-dash" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <h2 style={{ color: 'var(--text-secondary)' }}>Loading class aggregations board...</h2>
      </div>
    )
  }

  return (
    <div className="teacher-dash">
      {/* Banner */}
      <div className="teacher-banner">
        <div className="banner-bg"></div>
        <div className="container">
          <div className="teacher-banner-content">
            <div>
              <span className="demo-badge">Teacher demo</span>
              <h1 className="banner-title">{dashboardData.className}</h1>
              <p className="banner-subtitle">
                Review class performance, approve AI remedial drafts, and manage your student roster.
              </p>
              
              {/* Dynamic Board selector */}
              <div style={{ marginTop: '15px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                <select
                  style={{
                    background: '#1a1a2e',
                    border: '1px solid var(--primary)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    outline: 'none',
                    boxShadow: 'var(--shadow-glow)'
                  }}
                  value={selectedSchoolId || ''}
                  onChange={(e) => {
                    setSelectedSchoolId(e.target.value)
                    setActiveView('classList')
                  }}
                >
                  {schoolsList.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.board} Board — {s.name}
                    </option>
                  ))}
                </select>

                {activeView === 'classList' && (
                  <button 
                    className="btn-primary" 
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '13px' }}
                    onClick={handleGenerateClassHandout}
                  >
                    📘 Generate Class Handout
                  </button>
                )}
              </div>
            </div>
            
            <div className="quick-stats">
              <div className="quick-stat">
                <span className="quick-stat-value">{dashboardData.totalStudents}</span>
                <span className="quick-stat-label">Students</span>
              </div>
              <div className="quick-stat">
                <span className="quick-stat-value" style={{ color: 'var(--accent-red)' }}>{atRiskScienceCount}</span>
                <span className="quick-stat-label">At Risk (Science)</span>
              </div>
              <div className="quick-stat">
                <span className="quick-stat-value" style={{ color: 'var(--accent-green)' }}>{classScienceAverage}%</span>
                <span className="quick-stat-label">Science Class Avg</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container teacher-content">
        {activeView !== 'studentProfile' && (
          <div className="dash-tabs">
            <button
              type="button"
              className={`dash-tab ${activeView === 'classList' ? 'active' : ''}`}
              onClick={() => { setActiveView('classList'); setSelectedInsight(null) }}
            >
              Class overview
            </button>
            <button
              type="button"
              className={`dash-tab ${activeView === 'inbox' ? 'active' : ''}`}
              onClick={() => setActiveView('inbox')}
            >
              Approval inbox
              {pendingInsights.length > 0 && (
                <span className="tab-count">{pendingInsights.length}</span>
              )}
            </button>
          </div>
        )}

        {activeView === 'inbox' ? (
          <div className="glass-card inbox-review-panel">
            <h3 className="chart-title">AI remedial drafts awaiting your review</h3>
            <p className="chart-subtitle">
              Edit the message if needed, then approve to send it to the student or reject to discard.
            </p>

            {inboxLoading ? (
              <div className="empty-inbox">Loading inbox...</div>
            ) : pendingInsights.length === 0 ? (
              <div className="empty-inbox">
                <p>No pending drafts right now.</p>
                <p style={{ marginTop: 8, fontSize: '0.9rem' }}>
                  Grade a student exam from the Student demo to create a new AI draft.
                </p>
              </div>
            ) : (
              <div className="inbox-list" style={{ marginTop: 20 }}>
                {pendingInsights.map((insight) => (
                  <div className="inbox-item" key={insight.id}>
                    <div className="inbox-item-main">
                      <h4>{insight.student_name}</h4>
                      <p>Submitted {new Date(insight.created_at).toLocaleString()}</p>
                      <div className="inbox-preview">{insight.ai_draft_text}</div>
                    </div>
                    <div className="inbox-actions">
                      <button
                        type="button"
                        className="btn-reject"
                        disabled={insightActionLoading}
                        onClick={() => handleRejectInsight(insight.id)}
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        className="btn-approve"
                        disabled={insightActionLoading}
                        onClick={() => openInsightReview(insight)}
                      >
                        Review &amp; approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedInsight && (
              <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid var(--border-light)' }}>
                <h4 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>
                  Reviewing draft for {selectedInsight.student_name}
                </h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 0 }}>
                  Make any edits below before publishing to the student.
                </p>
                <textarea
                  className="inbox-review-textarea"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />
                <div className="inbox-actions">
                  <button
                    type="button"
                    className="btn-reject"
                    disabled={insightActionLoading}
                    onClick={() => handleRejectInsight(selectedInsight.id)}
                  >
                    Reject draft
                  </button>
                  <button
                    type="button"
                    className="btn-approve"
                    disabled={insightActionLoading || !reviewText.trim()}
                    onClick={handleApproveInsight}
                  >
                    {insightActionLoading ? 'Publishing...' : 'Approve & publish to student'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : activeView === 'classList' ? (
          /* ================= VIEW 1: CLASS LIST ================= */
          <>
            {/* KPI Ribbon */}
            <div className="kpi-ribbon">
              <div className="kpi-card">
                <div className="kpi-card-icon">🧪</div>
                <div className="kpi-card-info">
                  <span className="kpi-card-value">{classScienceAverage}%</span>
                  <span className="kpi-card-label">Science Average Score</span>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-card-icon">🏃</div>
                <div className="kpi-card-info">
                  <span className="kpi-card-value">87.5%</span>
                  <span className="kpi-card-label">Overall Class Attendance</span>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-card-icon">🚨</div>
                <div className="kpi-card-info">
                  <span className="kpi-card-value">{atRiskScienceCount}</span>
                  <span className="kpi-card-label">Students At-Risk (&lt;60%)</span>
                </div>
              </div>
            </div>

            {/* Add Student Bar */}
            <form className="add-student-bar" onSubmit={handleAddStudent}>
              <span style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.95rem' }}>🧑‍🎓 Roster Builder:</span>
              <input
                type="text"
                placeholder="Enter Student's Full Name..."
                className="add-student-input"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                disabled={actionLoading}
              />
              <button 
                type="submit" 
                className="btn-primary" 
                style={{ padding: '10px 20px', borderRadius: '8px', fontSize: '0.9rem' }}
                disabled={actionLoading || !newStudentName.trim()}
              >
                ➕ Add Student
              </button>
            </form>

            {/* Complete Student Ranking Data Grid */}
            <div className="glass-card table-card">
              <div className="table-header">
                <h3 className="chart-title">📋 Student Performance & Enrollment Roster (Science Focus)</h3>
              </div>
              <div className="table-wrapper">
                <table className="student-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Student Name</th>
                      <th>Student ID</th>
                      <th className="sortable" onClick={() => toggleSort('academic.science')}>
                        Science Grade{getSortIndicator('academic.science')}
                      </th>
                      <th>Attendance</th>
                      <th>Last Assignment</th>
                      <th>Status Badge</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedStudents.map((s, idx) => {
                      const score = s.academic.science || 75.0;
                      const attendance = getAttendanceForStudent(s);
                      const status = score >= 75 ? 'Excellent' : score >= 60 ? 'Average' : 'Struggling';
                      const badgeClass = score >= 75 ? 'status-good' : score >= 60 ? 'status-avg' : 'status-risk';
                      
                      return (
                        <tr key={s.id} className={score < 60 ? 'row-at-risk' : ''}>
                          <td className="rank-cell">{idx + 1}</td>
                          <td>
                            <div className="table-student">
                              <div className="table-avatar" style={{ background: stringToColor(s.name) }}>
                                {getInitials(s.name)}
                              </div>
                              <div>
                                <span 
                                  className="student-name-link"
                                  onClick={() => {
                                    setSelectedStudentId(s.id)
                                    setActiveView('studentProfile')
                                  }}
                                >
                                  {s.name}
                                </span>
                                <span className="table-roll">Roll #{s.rollNo}</span>
                              </div>
                            </div>
                          </td>
                          <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                            {s.id.length > 8 ? s.id.substring(0, 8) + '...' : s.id}
                          </td>
                          <td style={{ color: getScoreColor(score), fontWeight: '800', fontSize: '1.05rem' }}>
                            {score}%
                          </td>
                          <td>{roundToDecimal(attendance, 1)}%</td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {getLastAssignmentStatus(s)}
                          </td>
                          <td>
                            <span className={`status-badge ${badgeClass}`}>{status}</span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              className="remove-btn"
                              onClick={() => handleRemoveStudent(s.id)}
                              disabled={actionLoading}
                            >
                              🗑️ Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {pendingInsights.length > 0 && (
              <div className="glass-card" style={{ padding: '18px 20px', marginBottom: 20, borderLeft: '4px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {pendingInsights.length} AI draft{pendingInsights.length > 1 ? 's' : ''} need your review
                    </strong>
                    <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      Students are waiting for approved remedial guidance.
                    </p>
                  </div>
                  <button type="button" className="btn-primary" style={{ padding: '8px 16px' }} onClick={() => setActiveView('inbox')}>
                    Open inbox
                  </button>
                </div>
              </div>
            )}

            {/* Standard Dashboard Analytics Charts below for Class view */}
            <div className="dash-row">
              <div className="glass-card dash-card">
                <h3 className="chart-title">Subject averages</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={[
                    { subject: 'Math', average: dashboardData.subjectAverages['Mathematics'] },
                    { subject: 'Science', average: classScienceAverage },
                    { subject: 'English', average: dashboardData.subjectAverages['English'] },
                    { subject: 'Social Studies', average: dashboardData.subjectAverages['Social Studies'] }
                  ]}>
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
                      <Cell fill="#6366f1" />
                      <Cell fill="#10b981" />
                      <Cell fill="#f59e0b" />
                      <Cell fill="#ef4444" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="glass-card dash-card">
                <h3 className="chart-title">Performance breakdown</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Excellent (75+)', value: dashboardData.students.filter(s => (s.academic.science || 75.0) >= 75).length, color: '#10b981' },
                        { name: 'Average (60-74)', value: dashboardData.students.filter(s => (s.academic.science || 75.0) >= 60 && (s.academic.science || 75.0) < 75).length, color: '#f59e0b' },
                        { name: 'Struggling (<60)', value: dashboardData.students.filter(s => (s.academic.science || 75.0) < 60).length, color: '#ef4444' }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#f59e0b" />
                      <Cell fill="#ef4444" />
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
              <h3 className="chart-title">Top syllabus gaps</h3>
              <p className="chart-subtitle">Chapters where students scored below 60% on scanned papers</p>
              <div className="weak-topics-grid">
                {dashboardData.topWeakTopics.slice(0, 3).map((topic, idx) => (
                  <div className="weak-topic-card" key={idx}>
                    <div className="weak-topic-header">
                      <span className="weak-topic-subject">{topic.subject}</span>
                      <span className="weak-topic-badge">{topic.studentsBelow60} students flagged</span>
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
                    <span className="weak-topic-avg">Class average in chapter: {topic.avgScore}%</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* ================= VIEW 2: STUDENT DRILL-DOWN PROFILE ================= */
          activeStudent && (
            <>
              {/* Back Button */}
              <button 
                className="back-button"
                onClick={() => {
                  setActiveView('classList')
                  setSelectedStudentId(null)
                }}
              >
                ← Back to Class List
              </button>

              {/* Student Header Card */}
              <div className="glass-card profile-header-card">
                <div className="profile-header-flex">
                  <div className="profile-student-info">
                    <div 
                      className="profile-avatar"
                      style={{ background: stringToColor(activeStudent.name) }}
                    >
                      {getInitials(activeStudent.name)}
                    </div>
                    <div>
                      <h2 className="profile-name">{activeStudent.name}</h2>
                      <div className="profile-meta">
                        Class {activeStudent.class || '10-A'} · Roll #{activeStudent.rollNo} · Student ID: <span style={{ fontFamily: 'monospace' }}>{activeStudent.id}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button 
                      className="btn-primary"
                      onClick={() => handleGenerateStudentHandout(activeStudent)}
                    >
                      🧠 Generate AI Study Booklet
                    </button>
                  </div>
                </div>
              </div>

              {/* KPI Ribbon for Student */}
              <div className="kpi-ribbon">
                <div className="kpi-card">
                  <div className="kpi-card-icon">🧪</div>
                  <div className="kpi-card-info">
                    <span className="kpi-card-value" style={{ color: getScoreColor(activeStudent.academic.science || 75.0) }}>
                      {activeStudent.academic.science || 75.0}%
                    </span>
                    <span className="kpi-card-label">Science Grade</span>
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-card-icon">🏃</div>
                  <div className="kpi-card-info">
                    <span className="kpi-card-value">{roundToDecimal(getAttendanceForStudent(activeStudent), 1)}%</span>
                    <span className="kpi-card-label">Attendance Percentage</span>
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-card-icon">🏆</div>
                  <div className="kpi-card-info">
                    <span className="kpi-card-value">
                      #{sortedStudents.findIndex(s => s.id === activeStudent.id) + 1}
                    </span>
                    <span className="kpi-card-label">Class Science Rank</span>
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-card-icon">🏷️</div>
                  <div className="kpi-card-info">
                    <span className="kpi-card-value" style={{ fontSize: '1.4rem', color: getScoreColor(activeStudent.academic.science || 75.0) }}>
                      {(activeStudent.academic.science || 75.0) >= 75 ? 'EXCELLENT' : (activeStudent.academic.science || 75.0) >= 60 ? 'AVERAGE' : 'STRUGGLING'}
                    </span>
                    <span className="kpi-card-label">Performance Status</span>
                  </div>
                </div>
              </div>

              {/* Progress & Charts Row */}
              <div className="dash-row">
                {/* Academic Progress trend chart */}
                <div className="glass-card dash-card">
                  <h3 className="chart-title">📈 Science Monthly Progress Trend</h3>
                  <p className="chart-subtitle">Monthly academic progress compared directly against the flat Class Average Benchmark</p>
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={studentTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '8px', color: '#f8fafc'
                        }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#6366f1" 
                        strokeWidth={3} 
                        activeDot={{ r: 8 }} 
                        name={`${activeStudent.name}'s Score`}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="average" 
                        stroke="#8492a6" 
                        strokeDasharray="5 5" 
                        strokeWidth={2}
                        dot={false}
                        name="Class Avg Benchmark" 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Cross-Subject comparison chart */}
                <div className="glass-card dash-card">
                  <h3 className="chart-title">📊 Cross-Subject Academic Breakdown</h3>
                  <p className="chart-subtitle">Comparing individual performance metrics across all main course disciplines</p>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={subjectBreakdownData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '8px', color: '#f8fafc'
                        }}
                      />
                      <Bar dataKey="score" radius={[6, 6, 0, 0]} name="Subject Score">
                        {subjectBreakdownData.map((entry, idx) => (
                          <Cell 
                            key={idx} 
                            fill={entry.subject === 'Science' ? '#10b981' : '#6366f1'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Intervention Notes card */}
              <div className="glass-card notes-section">
                <h3 className="chart-title">📝 Teacher Intervention & Report Notes</h3>
                <p className="chart-subtitle" style={{ marginTop: '-8px', marginBottom: '8px' }}>
                  Write and save custom student review files, targeted syllabus interventions, and feedback.
                </p>
                <textarea
                  className="notes-textarea"
                  placeholder={`Write learning tips, exam feedback, or strategic notes for ${activeStudent.name} here...`}
                  value={teacherNotes[activeStudent.id] || ''}
                  onChange={(e) => {
                    setTeacherNotes(prev => ({ ...prev, [activeStudent.id]: e.target.value }))
                  }}
                />
                <button
                  className="btn-primary notes-save-btn"
                  onClick={() => handleSaveNotes(activeStudent.id, teacherNotes[activeStudent.id] || '')}
                >
                  💾 Save Notes
                </button>
              </div>

              {/* Custom Weak points lists for student */}
              <div className="glass-card">
                <h3 className="chart-title">🧬 Targeted Syllabus Improvement Map</h3>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
                  {activeStudent.weakPoints && activeStudent.weakPoints.map((wp, i) => (
                    <span 
                      key={i} 
                      className="status-badge status-risk" 
                      style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 'bold' }}
                    >
                      ⚠️ Focus: {wp}
                    </span>
                  ))}
                  <span 
                    className="status-badge status-good"
                    style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 'bold' }}
                  >
                    ✅ Excel: Chemistry Formulas
                  </span>
                  <span 
                    className="status-badge status-good"
                    style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 'bold' }}
                  >
                    ✅ Excel: Light & Reflections
                  </span>
                </div>
              </div>
            </>
          )
        )}
      </div>

      {/* AI Handout Generator Visual Overlay */}
      {handoutContent && (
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
              <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '20px' }}>{handoutTitle}</h2>
              <button 
                style={{ background: 'transparent', border: 'none', color: 'var(--accent-red-light)', fontSize: '24px', cursor: 'pointer' }}
                onClick={() => setHandoutContent(null)}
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
                {handoutContent}
              </pre>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px', marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
              <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => window.print()}>
                🖨️ Print Handout
              </button>
              <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => setHandoutContent(null)}>
                Close Booklet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generating Handout Loader Overlay */}
      {generatingHandout && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(10, 10, 15, 0.85)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center', border: '1px solid var(--primary-light)' }}>
            <div style={{ fontSize: '40px', animation: 'spin 1.5s linear infinite', marginBottom: '15px' }}>🧠</div>
            <h3 style={{ color: 'var(--text-primary)', margin: '0 0 10px 0' }}>Analyzing Graded Syllabus Gaps...</h3>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '13.5px' }}>
              Generating personalized remedial concept refreshers & worksheet booklet via ASTRA AI...
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default DemoTeacherDashboard
