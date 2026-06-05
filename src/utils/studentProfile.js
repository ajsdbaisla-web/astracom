import { students as mockStudents } from '../data/mockData'

function seedFromId(id, rollNo = 1) {
  const str = String(id)
  let hash = rollNo * 17
  for (let i = 0; i < str.length; i++) {
    hash = (hash + str.charCodeAt(i) * (i + 1)) % 100
  }
  return hash
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val))
}

export function resolveStudentListIndex(studentId, studentList) {
  const idx = studentList.findIndex((s) => String(s.id) === String(studentId))
  return idx >= 0 ? idx : 0
}

export function buildDemoAcademicProfile(studentInfo, listIndex = 0) {
  const mockByIndex = mockStudents[listIndex % mockStudents.length]
  const mockByName = mockStudents.find(
    (s) => s.name.toLowerCase() === (studentInfo?.name || '').toLowerCase()
  )
  const mockStud = mockByName || mockByIndex || mockStudents[0]

  if (mockByName || (typeof studentInfo?.id === 'number')) {
    return {
      student_name: mockStud.name,
      class_grade: mockStud.class.split('-')[0] || '10',
      section: mockStud.class.split('-')[1] || 'A',
      roll_no: mockStud.rollNo,
      attendance: mockStud.attendance,
      academic_averages: {
        Math: mockStud.academic.math,
        Science: mockStud.academic.science,
        English: mockStud.academic.english,
        Hindi: mockStud.academic.hindi,
        'Social St.': mockStud.academic.socialStudies,
      },
      weak_points: mockStud.weakPoints.map((wp) => ({
        topic: wp,
        subject: 'General',
        score: 55,
        tip: 'Focus on solving sample questions and conceptual formulas.',
      })),
      monthly_trend: mockStud.monthlyTrend || [],
      math_topics: mockStud.topicBreakdown?.math || [],
      is_demo_data: true,
    }
  }

  const seed = seedFromId(studentInfo?.id || listIndex, studentInfo?.roll_no || listIndex + 1)
  const roll = studentInfo?.roll_no || listIndex + 1
  const base = clamp(48 + roll * 5 + (seed % 22), 38, 96)

  return {
    student_name: studentInfo?.name || `Student ${roll}`,
    class_grade: studentInfo?.class_grade?.split('-')[0] || '10',
    section: studentInfo?.section || 'A',
    roll_no: roll,
    attendance: clamp(82 + (seed % 15), 78, 99),
    academic_averages: {
      Math: clamp(base + (seed % 11) - 5, 35, 100),
      Science: clamp(base + ((seed + 13) % 9) - 4, 35, 100),
      English: clamp(base + ((seed + 7) % 13) - 8, 35, 100),
      Hindi: clamp(base + ((seed + 3) % 7) - 2, 35, 100),
      'Social St.': clamp(base + ((seed + 21) % 10) - 6, 35, 100),
    },
    weak_points: [
      {
        topic: ['Trigonometry', 'Acids & Bases', 'Grammar', 'Map Work'][seed % 4],
        subject: 'Science',
        score: clamp(45 + (seed % 14) - 7, 32, 58),
        tip: 'Revise core concepts with 2 short practice sets this week.',
      },
    ],
    monthly_trend: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'].map((month, i) => ({
      month,
      academic: clamp(base + (i - 2) * 2, 35, 100),
      sports: clamp(60 + roll * 2 + (seed % 12) + i, 35, 100),
    })),
    math_topics: [
      { topic: 'Algebra', score: clamp(base + 4, 35, 100) },
      { topic: 'Geometry', score: clamp(base - 6, 35, 100) },
      { topic: 'Trigonometry', score: clamp(base - 14, 35, 100) },
      { topic: 'Statistics', score: clamp(base + 8, 35, 100) },
    ],
    is_demo_data: true,
  }
}

export function buildDemoSportsProfile(studentInfo, listIndex = 0) {
  const mockByIndex = mockStudents[listIndex % mockStudents.length]
  const mockByName = mockStudents.find(
    (s) => s.name.toLowerCase() === (studentInfo?.name || '').toLowerCase()
  )
  const mockStud = mockByName || mockByIndex || mockStudents[0]

  if (mockByName || (typeof studentInfo?.id === 'number')) {
    return {
      student_name: mockStud.name,
      sports_metrics: {
        Running: mockStud.sports.running,
        Cricket: mockStud.sports.cricket,
        Yoga: mockStud.sports.yoga,
        Kabaddi: mockStud.sports.kabaddi,
      },
      percentile_ranks: {
        running: 82.5,
        cricket: 78.0,
        yoga: 65.0,
        kabaddi: 72.5,
      },
      latest_run: {
        dist_km: 1.2,
        duration_min: 8.5,
        avg_hr: 142.5,
        vo2_max: 44.8,
      },
      latest_run_telemetry: mockStud.monthlyTrend || [],
      latest_pose_form_score: 95.0,
      latest_pose_feedback: { form_feedback: 'Stance looks balanced. Keep up the good form!' },
      is_demo_data: true,
    }
  }

  const seed = seedFromId(studentInfo?.id || listIndex, studentInfo?.roll_no || listIndex + 1)
  const roll = studentInfo?.roll_no || listIndex + 1

  return {
    student_name: studentInfo?.name || `Student ${roll}`,
    sports_metrics: {
      Running: clamp(55 + roll * 3 + (seed % 18), 45, 98),
      Cricket: clamp(50 + ((seed + 5) % 20) + roll, 40, 98),
      Yoga: clamp(48 + ((seed + 11) % 22), 42, 98),
      Kabaddi: clamp(52 + ((seed + 19) % 16) + Math.floor(roll / 2), 44, 98),
    },
    percentile_ranks: {
      running: 55 + (seed % 35),
      cricket: 50 + ((seed + 7) % 38),
      yoga: 45 + ((seed + 13) % 40),
      kabaddi: 48 + ((seed + 21) % 36),
    },
    latest_run: {
      dist_km: +(0.8 + (seed % 15) / 10).toFixed(1),
      duration_min: 6 + (seed % 12),
      avg_hr: 128 + (seed % 25),
      vo2_max: +(38 + (seed % 18) + roll * 0.3).toFixed(1),
    },
    latest_run_telemetry: [],
    latest_pose_form_score: 72 + (seed % 24),
    latest_pose_feedback: {
      form_feedback: 'Keep knees aligned and maintain steady breathing during squats.',
    },
    is_demo_data: true,
  }
}

export function mergeAcademicProfile(apiData, studentInfo, listIndex) {
  const demo = buildDemoAcademicProfile(studentInfo, listIndex)
  const averages = apiData?.academic_averages || {}
  const hasAverages = Object.keys(averages).length > 0

  return {
    ...demo,
    ...apiData,
    student_name: apiData?.student_name || demo.student_name,
    class_grade: apiData?.class_grade || demo.class_grade,
    section: apiData?.section || demo.section,
    roll_no: apiData?.roll_no || demo.roll_no,
    attendance: apiData?.attendance ?? demo.attendance,
    academic_averages: hasAverages ? averages : demo.academic_averages,
    weak_points: apiData?.weak_points?.length ? apiData.weak_points : demo.weak_points,
    monthly_trend: apiData?.monthly_trend?.length ? apiData.monthly_trend : demo.monthly_trend,
    math_topics: apiData?.math_topics?.length ? apiData.math_topics : demo.math_topics,
  }
}

export function mergeSportsProfile(apiData, studentInfo, listIndex) {
  const demo = buildDemoSportsProfile(studentInfo, listIndex)
  const metrics = apiData?.sports_metrics || {}
  const hasMetrics = Object.keys(metrics).length > 0

  return {
    ...demo,
    ...apiData,
    student_name: apiData?.student_name || demo.student_name,
    sports_metrics: hasMetrics ? metrics : demo.sports_metrics,
    percentile_ranks: apiData?.percentile_ranks || demo.percentile_ranks,
    latest_run: apiData?.latest_run?.dist_km ? apiData.latest_run : demo.latest_run,
    latest_pose_form_score: apiData?.latest_pose_form_score ?? demo.latest_pose_form_score,
    latest_pose_feedback: apiData?.latest_pose_feedback || demo.latest_pose_feedback,
  }
}
