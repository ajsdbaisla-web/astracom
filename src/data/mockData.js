// ============================================================
// ASTRA — Mock Data
// 20 Indian students with realistic names across regions
// ============================================================

export const students = [
  // ── 1. Aarav Sharma — Above Average ──────────────────────
  {
    id: 1,
    name: 'Aarav Sharma',
    class: '10-A',
    rollNo: 1,
    avatar: null,
    academic: { math: 78, science: 85, english: 62, hindi: 91, socialStudies: 73, overall: 77.8 },
    sports: { running: 72, cricket: 88, yoga: 65, kabaddi: 80, overall: 76.25 },
    attendance: 92,
    behavioural: { engagement: 85, discipline: 90, participation: 78 },
    weakPoints: ['English Grammar', 'Trigonometry', 'Yoga Flexibility'],
    monthlyTrend: [
      { month: 'Nov', academic: 68, sports: 70 },
      { month: 'Dec', academic: 71, sports: 72 },
      { month: 'Jan', academic: 74, sports: 74 },
      { month: 'Feb', academic: 75, sports: 75 },
      { month: 'Mar', academic: 76, sports: 76 },
      { month: 'Apr', academic: 78, sports: 76 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 85, total: 100 },
        { topic: 'Geometry', score: 72, total: 100 },
        { topic: 'Trigonometry', score: 55, total: 100 },
        { topic: 'Statistics', score: 90, total: 100 },
        { topic: 'Arithmetic', score: 88, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 88, total: 100 },
        { topic: 'Chemistry', score: 82, total: 100 },
        { topic: 'Biology', score: 85, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 48, total: 100 },
        { topic: 'Comprehension', score: 70, total: 100 },
        { topic: 'Writing', score: 65, total: 100 },
        { topic: 'Literature', score: 68, total: 100 },
      ],
    },
    aiTips: [
      'Practice English grammar exercises daily — focus on tenses and articles.',
      'Use visual aids for Trigonometry — draw unit circles and triangles.',
      'Join morning yoga sessions to improve flexibility score.',
    ],
  },

  // ── 2. Diya Iyer — High Achiever ────────────────────────
  {
    id: 2,
    name: 'Diya Iyer',
    class: '10-A',
    rollNo: 2,
    avatar: null,
    academic: { math: 95, science: 92, english: 88, hindi: 85, socialStudies: 90, overall: 90 },
    sports: { running: 78, cricket: 60, yoga: 92, kabaddi: 55, overall: 71.25 },
    attendance: 98,
    behavioural: { engagement: 95, discipline: 97, participation: 92 },
    weakPoints: ['Kabaddi Stamina', 'Cricket Batting', 'Hindi Poetry'],
    monthlyTrend: [
      { month: 'Nov', academic: 85, sports: 68 },
      { month: 'Dec', academic: 87, sports: 69 },
      { month: 'Jan', academic: 88, sports: 70 },
      { month: 'Feb', academic: 89, sports: 70 },
      { month: 'Mar', academic: 90, sports: 71 },
      { month: 'Apr', academic: 90, sports: 71 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 97, total: 100 },
        { topic: 'Geometry', score: 94, total: 100 },
        { topic: 'Trigonometry', score: 90, total: 100 },
        { topic: 'Statistics', score: 96, total: 100 },
        { topic: 'Arithmetic', score: 98, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 93, total: 100 },
        { topic: 'Chemistry', score: 90, total: 100 },
        { topic: 'Biology', score: 94, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 86, total: 100 },
        { topic: 'Comprehension', score: 92, total: 100 },
        { topic: 'Writing', score: 88, total: 100 },
        { topic: 'Literature', score: 85, total: 100 },
      ],
    },
    aiTips: [
      'Consider competitive math olympiad preparation — strong foundation already.',
      'Work on team sports endurance — short sprints and agility drills will help kabaddi.',
      'Read more Hindi poetry anthologies to strengthen literary analysis.',
    ],
  },

  // ── 3. Rohan Patel — Average, Sports-Oriented ───────────
  {
    id: 3,
    name: 'Rohan Patel',
    class: '10-A',
    rollNo: 3,
    avatar: null,
    academic: { math: 62, science: 58, english: 55, hindi: 70, socialStudies: 60, overall: 61 },
    sports: { running: 90, cricket: 92, yoga: 70, kabaddi: 88, overall: 85 },
    attendance: 85,
    behavioural: { engagement: 70, discipline: 65, participation: 88 },
    weakPoints: ['English Writing', 'Chemistry', 'Social Studies Map Work'],
    monthlyTrend: [
      { month: 'Nov', academic: 55, sports: 80 },
      { month: 'Dec', academic: 57, sports: 82 },
      { month: 'Jan', academic: 58, sports: 83 },
      { month: 'Feb', academic: 59, sports: 84 },
      { month: 'Mar', academic: 60, sports: 85 },
      { month: 'Apr', academic: 61, sports: 85 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 65, total: 100 },
        { topic: 'Geometry', score: 60, total: 100 },
        { topic: 'Trigonometry', score: 48, total: 100 },
        { topic: 'Statistics', score: 72, total: 100 },
        { topic: 'Arithmetic', score: 68, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 62, total: 100 },
        { topic: 'Chemistry', score: 45, total: 100 },
        { topic: 'Biology', score: 66, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 52, total: 100 },
        { topic: 'Comprehension', score: 60, total: 100 },
        { topic: 'Writing', score: 42, total: 100 },
        { topic: 'Literature', score: 58, total: 100 },
      ],
    },
    aiTips: [
      'Allocate 1 hour daily to academics — use sports analogies to make concepts relatable.',
      'Chemistry needs urgent attention — start with NCERT basics and balancing equations.',
      'Practice essay writing 3x per week. Start with sports-related topics for motivation.',
    ],
  },

  // ── 4. Ananya Reddy — Consistent High Performer ─────────
  {
    id: 4,
    name: 'Ananya Reddy',
    class: '10-A',
    rollNo: 4,
    avatar: null,
    academic: { math: 88, science: 91, english: 85, hindi: 78, socialStudies: 82, overall: 84.8 },
    sports: { running: 75, cricket: 58, yoga: 88, kabaddi: 62, overall: 70.75 },
    attendance: 96,
    behavioural: { engagement: 92, discipline: 94, participation: 85 },
    weakPoints: ['Cricket Skills', 'Kabaddi Agility', 'Hindi Grammar'],
    monthlyTrend: [
      { month: 'Nov', academic: 80, sports: 66 },
      { month: 'Dec', academic: 81, sports: 67 },
      { month: 'Jan', academic: 82, sports: 68 },
      { month: 'Feb', academic: 83, sports: 69 },
      { month: 'Mar', academic: 84, sports: 70 },
      { month: 'Apr', academic: 85, sports: 71 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 90, total: 100 },
        { topic: 'Geometry', score: 88, total: 100 },
        { topic: 'Trigonometry', score: 78, total: 100 },
        { topic: 'Statistics', score: 92, total: 100 },
        { topic: 'Arithmetic', score: 91, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 90, total: 100 },
        { topic: 'Chemistry', score: 88, total: 100 },
        { topic: 'Biology', score: 95, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 82, total: 100 },
        { topic: 'Comprehension', score: 88, total: 100 },
        { topic: 'Writing', score: 86, total: 100 },
        { topic: 'Literature', score: 84, total: 100 },
      ],
    },
    aiTips: [
      'Biology is a clear strength — explore NTSE / Biology Olympiad prep.',
      'For cricket, focus on hand-eye coordination drills 15 min daily.',
      'Practice Hindi vyakaran (grammar) with Arihant workbooks for structured exercises.',
    ],
  },

  // ── 5. Kabir Singh — Struggling Student ─────────────────
  {
    id: 5,
    name: 'Kabir Singh',
    class: '10-A',
    rollNo: 5,
    avatar: null,
    academic: { math: 42, science: 48, english: 38, hindi: 55, socialStudies: 45, overall: 45.6 },
    sports: { running: 65, cricket: 70, yoga: 40, kabaddi: 72, overall: 61.75 },
    attendance: 72,
    behavioural: { engagement: 45, discipline: 50, participation: 40 },
    weakPoints: ['English Overall', 'Math Fundamentals', 'Yoga', 'Attendance'],
    monthlyTrend: [
      { month: 'Nov', academic: 50, sports: 62 },
      { month: 'Dec', academic: 48, sports: 61 },
      { month: 'Jan', academic: 46, sports: 60 },
      { month: 'Feb', academic: 45, sports: 61 },
      { month: 'Mar', academic: 44, sports: 62 },
      { month: 'Apr', academic: 46, sports: 62 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 40, total: 100 },
        { topic: 'Geometry', score: 38, total: 100 },
        { topic: 'Trigonometry', score: 30, total: 100 },
        { topic: 'Statistics', score: 55, total: 100 },
        { topic: 'Arithmetic', score: 50, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 45, total: 100 },
        { topic: 'Chemistry', score: 40, total: 100 },
        { topic: 'Biology', score: 58, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 30, total: 100 },
        { topic: 'Comprehension', score: 42, total: 100 },
        { topic: 'Writing', score: 35, total: 100 },
        { topic: 'Literature', score: 40, total: 100 },
      ],
    },
    aiTips: [
      'Attendance is critical — aim for 85%+ to avoid missing foundational concepts.',
      'Start with Class 8 math basics to rebuild the foundation before advanced topics.',
      'Use bilingual (Hindi-English) study material to bridge the English gap gradually.',
    ],
  },

  // ── 6. Priya Nair — Excellent All-Rounder ───────────────
  {
    id: 6,
    name: 'Priya Nair',
    class: '10-A',
    rollNo: 6,
    avatar: null,
    academic: { math: 92, science: 89, english: 94, hindi: 88, socialStudies: 91, overall: 90.8 },
    sports: { running: 85, cricket: 65, yoga: 95, kabaddi: 70, overall: 78.75 },
    attendance: 97,
    behavioural: { engagement: 96, discipline: 95, participation: 94 },
    weakPoints: ['Cricket Bowling', 'Kabaddi Tackling'],
    monthlyTrend: [
      { month: 'Nov', academic: 88, sports: 75 },
      { month: 'Dec', academic: 89, sports: 76 },
      { month: 'Jan', academic: 89, sports: 77 },
      { month: 'Feb', academic: 90, sports: 77 },
      { month: 'Mar', academic: 91, sports: 78 },
      { month: 'Apr', academic: 91, sports: 79 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 94, total: 100 },
        { topic: 'Geometry', score: 90, total: 100 },
        { topic: 'Trigonometry', score: 85, total: 100 },
        { topic: 'Statistics', score: 95, total: 100 },
        { topic: 'Arithmetic', score: 96, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 88, total: 100 },
        { topic: 'Chemistry', score: 85, total: 100 },
        { topic: 'Biology', score: 94, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 92, total: 100 },
        { topic: 'Comprehension', score: 96, total: 100 },
        { topic: 'Writing', score: 95, total: 100 },
        { topic: 'Literature', score: 93, total: 100 },
      ],
    },
    aiTips: [
      'Outstanding overall performance — consider mentoring peers in English & Biology.',
      'For cricket bowling, practice seam position drills with a coach.',
      'Explore national-level yoga competitions — flexibility and form are already excellent.',
    ],
  },

  // ── 7. Arjun Das — Below Average, Improving ─────────────
  {
    id: 7,
    name: 'Arjun Das',
    class: '10-A',
    rollNo: 7,
    avatar: null,
    academic: { math: 55, science: 60, english: 50, hindi: 65, socialStudies: 58, overall: 57.6 },
    sports: { running: 68, cricket: 75, yoga: 50, kabaddi: 78, overall: 67.75 },
    attendance: 80,
    behavioural: { engagement: 60, discipline: 68, participation: 55 },
    weakPoints: ['English Comprehension', 'Trigonometry', 'Yoga Balance', 'Geometry'],
    monthlyTrend: [
      { month: 'Nov', academic: 48, sports: 60 },
      { month: 'Dec', academic: 50, sports: 62 },
      { month: 'Jan', academic: 52, sports: 63 },
      { month: 'Feb', academic: 54, sports: 65 },
      { month: 'Mar', academic: 56, sports: 66 },
      { month: 'Apr', academic: 58, sports: 68 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 58, total: 100 },
        { topic: 'Geometry', score: 45, total: 100 },
        { topic: 'Trigonometry', score: 38, total: 100 },
        { topic: 'Statistics', score: 68, total: 100 },
        { topic: 'Arithmetic', score: 62, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 58, total: 100 },
        { topic: 'Chemistry', score: 55, total: 100 },
        { topic: 'Biology', score: 68, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 48, total: 100 },
        { topic: 'Comprehension', score: 42, total: 100 },
        { topic: 'Writing', score: 52, total: 100 },
        { topic: 'Literature', score: 55, total: 100 },
      ],
    },
    aiTips: [
      'Great improvement trend — keep the momentum! Consistency is key.',
      'Use NCERT exemplar for Geometry — focus on theorems with diagrams.',
      'Read one English newspaper article daily and summarize in 5 sentences.',
    ],
  },

  // ── 8. Meera Joshi — Strong in Languages ────────────────
  {
    id: 8,
    name: 'Meera Joshi',
    class: '10-A',
    rollNo: 8,
    avatar: null,
    academic: { math: 58, science: 62, english: 90, hindi: 94, socialStudies: 85, overall: 77.8 },
    sports: { running: 60, cricket: 45, yoga: 82, kabaddi: 50, overall: 59.25 },
    attendance: 94,
    behavioural: { engagement: 88, discipline: 92, participation: 80 },
    weakPoints: ['Math Overall', 'Cricket', 'Kabaddi', 'Physics'],
    monthlyTrend: [
      { month: 'Nov', academic: 72, sports: 55 },
      { month: 'Dec', academic: 73, sports: 56 },
      { month: 'Jan', academic: 75, sports: 57 },
      { month: 'Feb', academic: 76, sports: 58 },
      { month: 'Mar', academic: 77, sports: 58 },
      { month: 'Apr', academic: 78, sports: 59 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 60, total: 100 },
        { topic: 'Geometry', score: 55, total: 100 },
        { topic: 'Trigonometry', score: 42, total: 100 },
        { topic: 'Statistics', score: 68, total: 100 },
        { topic: 'Arithmetic', score: 65, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 50, total: 100 },
        { topic: 'Chemistry', score: 65, total: 100 },
        { topic: 'Biology', score: 72, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 88, total: 100 },
        { topic: 'Comprehension', score: 92, total: 100 },
        { topic: 'Writing', score: 91, total: 100 },
        { topic: 'Literature', score: 90, total: 100 },
      ],
    },
    aiTips: [
      'Leverage language strength — try learning math concepts through English explanations and word problems.',
      'Physics needs conceptual clarity — use PhET simulations for interactive learning.',
      'Join a team sport training group for motivation — kabaddi can build confidence.',
    ],
  },

  // ── 9. Vikram Malhotra — Inconsistent Performer ─────────
  {
    id: 9,
    name: 'Vikram Malhotra',
    class: '10-A',
    rollNo: 9,
    avatar: null,
    academic: { math: 70, science: 55, english: 72, hindi: 68, socialStudies: 65, overall: 66 },
    sports: { running: 82, cricket: 85, yoga: 55, kabaddi: 80, overall: 75.5 },
    attendance: 78,
    behavioural: { engagement: 65, discipline: 60, participation: 72 },
    weakPoints: ['Chemistry', 'Social Studies', 'Yoga', 'Discipline'],
    monthlyTrend: [
      { month: 'Nov', academic: 72, sports: 74 },
      { month: 'Dec', academic: 68, sports: 75 },
      { month: 'Jan', academic: 65, sports: 73 },
      { month: 'Feb', academic: 70, sports: 76 },
      { month: 'Mar', academic: 63, sports: 74 },
      { month: 'Apr', academic: 66, sports: 76 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 75, total: 100 },
        { topic: 'Geometry', score: 68, total: 100 },
        { topic: 'Trigonometry', score: 60, total: 100 },
        { topic: 'Statistics', score: 78, total: 100 },
        { topic: 'Arithmetic', score: 72, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 62, total: 100 },
        { topic: 'Chemistry', score: 40, total: 100 },
        { topic: 'Biology', score: 60, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 68, total: 100 },
        { topic: 'Comprehension', score: 75, total: 100 },
        { topic: 'Writing', score: 72, total: 100 },
        { topic: 'Literature', score: 70, total: 100 },
      ],
    },
    aiTips: [
      'Inconsistency suggests focus issues — try the Pomodoro technique (25 min study, 5 min break).',
      'Chemistry is the biggest gap — start with periodic table mnemonics and reaction basics.',
      'Maintain a daily study log to build discipline and accountability.',
    ],
  },

  // ── 10. Sneha Banerjee — Topper Material ────────────────
  {
    id: 10,
    name: 'Sneha Banerjee',
    class: '10-A',
    rollNo: 10,
    avatar: null,
    academic: { math: 96, science: 94, english: 92, hindi: 90, socialStudies: 95, overall: 93.4 },
    sports: { running: 80, cricket: 62, yoga: 90, kabaddi: 65, overall: 74.25 },
    attendance: 99,
    behavioural: { engagement: 98, discipline: 98, participation: 96 },
    weakPoints: ['Cricket Fielding', 'Kabaddi Endurance'],
    monthlyTrend: [
      { month: 'Nov', academic: 90, sports: 70 },
      { month: 'Dec', academic: 91, sports: 71 },
      { month: 'Jan', academic: 92, sports: 72 },
      { month: 'Feb', academic: 92, sports: 73 },
      { month: 'Mar', academic: 93, sports: 74 },
      { month: 'Apr', academic: 93, sports: 74 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 98, total: 100 },
        { topic: 'Geometry', score: 95, total: 100 },
        { topic: 'Trigonometry', score: 92, total: 100 },
        { topic: 'Statistics', score: 97, total: 100 },
        { topic: 'Arithmetic', score: 98, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 95, total: 100 },
        { topic: 'Chemistry', score: 92, total: 100 },
        { topic: 'Biology', score: 96, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 90, total: 100 },
        { topic: 'Comprehension', score: 94, total: 100 },
        { topic: 'Writing', score: 92, total: 100 },
        { topic: 'Literature', score: 93, total: 100 },
      ],
    },
    aiTips: [
      'Class topper — challenge with JEE/NEET foundation prep and advanced problems.',
      'Cricket fielding can improve with reflex drills and lateral movement exercises.',
      'Consider leading a peer-tutoring group — teaching strengthens understanding.',
    ],
  },

  // ── 11. Ishaan Gupta — Average, Needs Push ──────────────
  {
    id: 11,
    name: 'Ishaan Gupta',
    class: '10-A',
    rollNo: 11,
    avatar: null,
    academic: { math: 65, science: 68, english: 60, hindi: 72, socialStudies: 64, overall: 65.8 },
    sports: { running: 74, cricket: 78, yoga: 58, kabaddi: 76, overall: 71.5 },
    attendance: 88,
    behavioural: { engagement: 72, discipline: 75, participation: 68 },
    weakPoints: ['English Writing', 'Trigonometry', 'Yoga Postures', 'Social Studies'],
    monthlyTrend: [
      { month: 'Nov', academic: 62, sports: 68 },
      { month: 'Dec', academic: 63, sports: 69 },
      { month: 'Jan', academic: 64, sports: 70 },
      { month: 'Feb', academic: 64, sports: 70 },
      { month: 'Mar', academic: 65, sports: 71 },
      { month: 'Apr', academic: 66, sports: 72 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 70, total: 100 },
        { topic: 'Geometry', score: 62, total: 100 },
        { topic: 'Trigonometry', score: 48, total: 100 },
        { topic: 'Statistics', score: 75, total: 100 },
        { topic: 'Arithmetic', score: 72, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 70, total: 100 },
        { topic: 'Chemistry', score: 62, total: 100 },
        { topic: 'Biology', score: 72, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 58, total: 100 },
        { topic: 'Comprehension', score: 65, total: 100 },
        { topic: 'Writing', score: 50, total: 100 },
        { topic: 'Literature', score: 62, total: 100 },
      ],
    },
    aiTips: [
      'Has potential to break into 75+ bracket with consistent effort.',
      'English writing: practice letter and essay formats — focus on structure, not just content.',
      'Create a timetable with dedicated slots for weak subjects — avoid binge studying.',
    ],
  },

  // ── 12. Kavya Menon — Strong in Science ─────────────────
  {
    id: 12,
    name: 'Kavya Menon',
    class: '10-A',
    rollNo: 12,
    avatar: null,
    academic: { math: 80, science: 94, english: 75, hindi: 70, socialStudies: 72, overall: 78.2 },
    sports: { running: 70, cricket: 50, yoga: 85, kabaddi: 55, overall: 65 },
    attendance: 93,
    behavioural: { engagement: 90, discipline: 88, participation: 82 },
    weakPoints: ['Hindi Literature', 'Cricket', 'Kabaddi', 'Social Studies Map Work'],
    monthlyTrend: [
      { month: 'Nov', academic: 74, sports: 60 },
      { month: 'Dec', academic: 75, sports: 61 },
      { month: 'Jan', academic: 76, sports: 62 },
      { month: 'Feb', academic: 77, sports: 63 },
      { month: 'Mar', academic: 78, sports: 64 },
      { month: 'Apr', academic: 78, sports: 65 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 82, total: 100 },
        { topic: 'Geometry', score: 78, total: 100 },
        { topic: 'Trigonometry', score: 72, total: 100 },
        { topic: 'Statistics', score: 85, total: 100 },
        { topic: 'Arithmetic', score: 84, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 95, total: 100 },
        { topic: 'Chemistry', score: 92, total: 100 },
        { topic: 'Biology', score: 96, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 72, total: 100 },
        { topic: 'Comprehension', score: 78, total: 100 },
        { topic: 'Writing', score: 74, total: 100 },
        { topic: 'Literature', score: 76, total: 100 },
      ],
    },
    aiTips: [
      'Science prodigy — encourage participation in Science Olympiad and KVPY.',
      'Hindi literature needs creative engagement — watch Hindi plays/films and discuss themes.',
      'Social Studies map work: practice with blank maps daily for 10 minutes.',
    ],
  },

  // ── 13. Aditya Kulkarni — Below Average ─────────────────
  {
    id: 13,
    name: 'Aditya Kulkarni',
    class: '10-A',
    rollNo: 13,
    avatar: null,
    academic: { math: 48, science: 52, english: 45, hindi: 60, socialStudies: 50, overall: 51 },
    sports: { running: 72, cricket: 80, yoga: 45, kabaddi: 75, overall: 68 },
    attendance: 76,
    behavioural: { engagement: 55, discipline: 58, participation: 50 },
    weakPoints: ['English Overall', 'Math Fundamentals', 'Yoga', 'Science Practicals'],
    monthlyTrend: [
      { month: 'Nov', academic: 52, sports: 65 },
      { month: 'Dec', academic: 51, sports: 66 },
      { month: 'Jan', academic: 50, sports: 66 },
      { month: 'Feb', academic: 50, sports: 67 },
      { month: 'Mar', academic: 51, sports: 67 },
      { month: 'Apr', academic: 51, sports: 68 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 50, total: 100 },
        { topic: 'Geometry', score: 42, total: 100 },
        { topic: 'Trigonometry', score: 35, total: 100 },
        { topic: 'Statistics', score: 58, total: 100 },
        { topic: 'Arithmetic', score: 55, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 50, total: 100 },
        { topic: 'Chemistry', score: 48, total: 100 },
        { topic: 'Biology', score: 58, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 38, total: 100 },
        { topic: 'Comprehension', score: 48, total: 100 },
        { topic: 'Writing', score: 40, total: 100 },
        { topic: 'Literature', score: 50, total: 100 },
      ],
    },
    aiTips: [
      'At risk of failing — needs immediate intervention and parent-teacher meeting.',
      'Start with Class 9 NCERT revision before attempting Class 10 topics.',
      'Pair with a study buddy from the top performers for peer-assisted learning.',
    ],
  },

  // ── 14. Riya Chatterjee — Well-Rounded ──────────────────
  {
    id: 14,
    name: 'Riya Chatterjee',
    class: '10-A',
    rollNo: 14,
    avatar: null,
    academic: { math: 82, science: 80, english: 78, hindi: 84, socialStudies: 80, overall: 80.8 },
    sports: { running: 78, cricket: 72, yoga: 80, kabaddi: 74, overall: 76 },
    attendance: 95,
    behavioural: { engagement: 85, discipline: 88, participation: 82 },
    weakPoints: ['Trigonometry', 'Organic Chemistry', 'Cricket Bowling'],
    monthlyTrend: [
      { month: 'Nov', academic: 76, sports: 72 },
      { month: 'Dec', academic: 77, sports: 73 },
      { month: 'Jan', academic: 78, sports: 74 },
      { month: 'Feb', academic: 79, sports: 75 },
      { month: 'Mar', academic: 80, sports: 75 },
      { month: 'Apr', academic: 81, sports: 76 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 85, total: 100 },
        { topic: 'Geometry', score: 82, total: 100 },
        { topic: 'Trigonometry', score: 65, total: 100 },
        { topic: 'Statistics', score: 88, total: 100 },
        { topic: 'Arithmetic', score: 90, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 82, total: 100 },
        { topic: 'Chemistry', score: 72, total: 100 },
        { topic: 'Biology', score: 85, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 76, total: 100 },
        { topic: 'Comprehension', score: 80, total: 100 },
        { topic: 'Writing', score: 78, total: 100 },
        { topic: 'Literature', score: 78, total: 100 },
      ],
    },
    aiTips: [
      'Solid all-round performance — target 85+ by focusing on 2-3 weak topics.',
      'Trigonometry: use Khan Academy videos + practice sets for Sin/Cos/Tan identities.',
      'Organic Chemistry: create reaction flow charts — visual mapping aids retention.',
    ],
  },

  // ── 15. Siddharth Verma — Strong in Math ────────────────
  {
    id: 15,
    name: 'Siddharth Verma',
    class: '10-A',
    rollNo: 15,
    avatar: null,
    academic: { math: 95, science: 78, english: 58, hindi: 65, socialStudies: 60, overall: 71.2 },
    sports: { running: 68, cricket: 72, yoga: 55, kabaddi: 70, overall: 66.25 },
    attendance: 90,
    behavioural: { engagement: 78, discipline: 80, participation: 65 },
    weakPoints: ['English Overall', 'Hindi Poetry', 'Social Studies', 'Yoga'],
    monthlyTrend: [
      { month: 'Nov', academic: 68, sports: 62 },
      { month: 'Dec', academic: 69, sports: 63 },
      { month: 'Jan', academic: 70, sports: 64 },
      { month: 'Feb', academic: 70, sports: 65 },
      { month: 'Mar', academic: 71, sports: 65 },
      { month: 'Apr', academic: 71, sports: 66 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 98, total: 100 },
        { topic: 'Geometry', score: 92, total: 100 },
        { topic: 'Trigonometry', score: 90, total: 100 },
        { topic: 'Statistics', score: 96, total: 100 },
        { topic: 'Arithmetic', score: 97, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 85, total: 100 },
        { topic: 'Chemistry', score: 72, total: 100 },
        { topic: 'Biology', score: 76, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 50, total: 100 },
        { topic: 'Comprehension', score: 62, total: 100 },
        { topic: 'Writing', score: 55, total: 100 },
        { topic: 'Literature', score: 58, total: 100 },
      ],
    },
    aiTips: [
      'Math genius — enroll in Math Olympiad (RMO/IOQM) prep immediately.',
      'English is dragging overall down significantly — daily 30-min reading habit is essential.',
      'Social Studies: use mind maps for history chapters — visual learners retain dates/events better.',
    ],
  },

  // ── 16. Tanvi Bhat — Declining Performer ────────────────
  {
    id: 16,
    name: 'Tanvi Bhat',
    class: '10-A',
    rollNo: 16,
    avatar: null,
    academic: { math: 60, science: 65, english: 70, hindi: 74, socialStudies: 68, overall: 67.4 },
    sports: { running: 62, cricket: 48, yoga: 75, kabaddi: 52, overall: 59.25 },
    attendance: 82,
    behavioural: { engagement: 62, discipline: 70, participation: 58 },
    weakPoints: ['Math Problem Solving', 'Cricket', 'Kabaddi', 'Participation'],
    monthlyTrend: [
      { month: 'Nov', academic: 74, sports: 62 },
      { month: 'Dec', academic: 72, sports: 61 },
      { month: 'Jan', academic: 70, sports: 60 },
      { month: 'Feb', academic: 69, sports: 60 },
      { month: 'Mar', academic: 68, sports: 59 },
      { month: 'Apr', academic: 67, sports: 59 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 62, total: 100 },
        { topic: 'Geometry', score: 58, total: 100 },
        { topic: 'Trigonometry', score: 45, total: 100 },
        { topic: 'Statistics', score: 70, total: 100 },
        { topic: 'Arithmetic', score: 65, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 62, total: 100 },
        { topic: 'Chemistry', score: 60, total: 100 },
        { topic: 'Biology', score: 72, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 68, total: 100 },
        { topic: 'Comprehension', score: 72, total: 100 },
        { topic: 'Writing', score: 70, total: 100 },
        { topic: 'Literature', score: 68, total: 100 },
      ],
    },
    aiTips: [
      '⚠️ Declining trend detected — investigate if there are external factors affecting focus.',
      'Math: go back to basics. Practice 10 problems daily from R.D. Sharma.',
      'Encourage participation in class discussions — set small, achievable speaking goals.',
    ],
  },

  // ── 17. Farhan Sheikh — Struggling, Low Attendance ──────
  {
    id: 17,
    name: 'Farhan Sheikh',
    class: '10-A',
    rollNo: 17,
    avatar: null,
    academic: { math: 38, science: 42, english: 35, hindi: 50, socialStudies: 40, overall: 41 },
    sports: { running: 58, cricket: 65, yoga: 35, kabaddi: 62, overall: 55 },
    attendance: 65,
    behavioural: { engagement: 40, discipline: 45, participation: 35 },
    weakPoints: ['All Subjects', 'Attendance', 'Yoga', 'Class Engagement'],
    monthlyTrend: [
      { month: 'Nov', academic: 45, sports: 58 },
      { month: 'Dec', academic: 43, sports: 57 },
      { month: 'Jan', academic: 42, sports: 56 },
      { month: 'Feb', academic: 41, sports: 55 },
      { month: 'Mar', academic: 40, sports: 55 },
      { month: 'Apr', academic: 41, sports: 55 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 38, total: 100 },
        { topic: 'Geometry', score: 32, total: 100 },
        { topic: 'Trigonometry', score: 25, total: 100 },
        { topic: 'Statistics', score: 48, total: 100 },
        { topic: 'Arithmetic', score: 45, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 40, total: 100 },
        { topic: 'Chemistry', score: 35, total: 100 },
        { topic: 'Biology', score: 50, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 28, total: 100 },
        { topic: 'Comprehension', score: 38, total: 100 },
        { topic: 'Writing', score: 30, total: 100 },
        { topic: 'Literature', score: 40, total: 100 },
      ],
    },
    aiTips: [
      '🚨 Critical: Attendance at 65% — this alone can cause failure. Immediate counselor intervention needed.',
      'Start with foundational literacy — ensure Class 7-8 concepts are clear before Class 10 material.',
      'Small wins approach: set daily micro-goals (e.g., solve 5 easy problems) to build confidence.',
    ],
  },

  // ── 18. Lakshmi Pillai — Above Average, Steady ──────────
  {
    id: 18,
    name: 'Lakshmi Pillai',
    class: '10-A',
    rollNo: 18,
    avatar: null,
    academic: { math: 82, science: 85, english: 80, hindi: 76, socialStudies: 84, overall: 81.4 },
    sports: { running: 76, cricket: 60, yoga: 88, kabaddi: 62, overall: 71.5 },
    attendance: 96,
    behavioural: { engagement: 88, discipline: 90, participation: 84 },
    weakPoints: ['Cricket Batting', 'Kabaddi Speed', 'Hindi Composition'],
    monthlyTrend: [
      { month: 'Nov', academic: 78, sports: 68 },
      { month: 'Dec', academic: 79, sports: 69 },
      { month: 'Jan', academic: 80, sports: 70 },
      { month: 'Feb', academic: 80, sports: 70 },
      { month: 'Mar', academic: 81, sports: 71 },
      { month: 'Apr', academic: 81, sports: 72 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 85, total: 100 },
        { topic: 'Geometry', score: 80, total: 100 },
        { topic: 'Trigonometry', score: 72, total: 100 },
        { topic: 'Statistics', score: 88, total: 100 },
        { topic: 'Arithmetic', score: 86, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 84, total: 100 },
        { topic: 'Chemistry', score: 82, total: 100 },
        { topic: 'Biology', score: 90, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 78, total: 100 },
        { topic: 'Comprehension', score: 82, total: 100 },
        { topic: 'Writing', score: 80, total: 100 },
        { topic: 'Literature', score: 80, total: 100 },
      ],
    },
    aiTips: [
      'Consistent and reliable — aim for 85+ by sharpening Trigonometry and Hindi.',
      'Hindi composition: read Premchand stories and practice paraphrasing in your own words.',
      'Cricket: batting practice with throwdowns 3x per week will build timing.',
    ],
  },

  // ── 19. Nikhil Rao — Average, Sports Star ───────────────
  {
    id: 19,
    name: 'Nikhil Rao',
    class: '10-A',
    rollNo: 19,
    avatar: null,
    academic: { math: 58, science: 55, english: 52, hindi: 62, socialStudies: 55, overall: 56.4 },
    sports: { running: 92, cricket: 95, yoga: 60, kabaddi: 90, overall: 84.25 },
    attendance: 82,
    behavioural: { engagement: 65, discipline: 62, participation: 75 },
    weakPoints: ['English Overall', 'Science Overall', 'Math Geometry', 'Academics Focus'],
    monthlyTrend: [
      { month: 'Nov', academic: 54, sports: 80 },
      { month: 'Dec', academic: 55, sports: 81 },
      { month: 'Jan', academic: 55, sports: 82 },
      { month: 'Feb', academic: 56, sports: 83 },
      { month: 'Mar', academic: 56, sports: 84 },
      { month: 'Apr', academic: 56, sports: 84 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 62, total: 100 },
        { topic: 'Geometry', score: 48, total: 100 },
        { topic: 'Trigonometry', score: 42, total: 100 },
        { topic: 'Statistics', score: 68, total: 100 },
        { topic: 'Arithmetic', score: 65, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 55, total: 100 },
        { topic: 'Chemistry', score: 48, total: 100 },
        { topic: 'Biology', score: 62, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 45, total: 100 },
        { topic: 'Comprehension', score: 55, total: 100 },
        { topic: 'Writing', score: 48, total: 100 },
        { topic: 'Literature', score: 55, total: 100 },
      ],
    },
    aiTips: [
      'Elite athlete — ensure academics don\'t fall below 60% to maintain sports eligibility.',
      'Use audio-visual content (YouTube, Byju\'s) for science — suited for active learners.',
      'Geometry: use sports analogies (angles in cricket, field dimensions) to make it relatable.',
    ],
  },

  // ── 20. Zara Khan — Good, Needs Confidence ──────────────
  {
    id: 20,
    name: 'Zara Khan',
    class: '10-A',
    rollNo: 20,
    avatar: null,
    academic: { math: 72, science: 78, english: 82, hindi: 80, socialStudies: 76, overall: 77.6 },
    sports: { running: 70, cricket: 55, yoga: 78, kabaddi: 58, overall: 65.25 },
    attendance: 91,
    behavioural: { engagement: 75, discipline: 85, participation: 60 },
    weakPoints: ['Cricket Skills', 'Kabaddi Tackling', 'Class Participation', 'Trigonometry'],
    monthlyTrend: [
      { month: 'Nov', academic: 72, sports: 60 },
      { month: 'Dec', academic: 73, sports: 61 },
      { month: 'Jan', academic: 74, sports: 62 },
      { month: 'Feb', academic: 75, sports: 63 },
      { month: 'Mar', academic: 76, sports: 64 },
      { month: 'Apr', academic: 78, sports: 65 },
    ],
    topicBreakdown: {
      math: [
        { topic: 'Algebra', score: 76, total: 100 },
        { topic: 'Geometry', score: 70, total: 100 },
        { topic: 'Trigonometry', score: 55, total: 100 },
        { topic: 'Statistics', score: 80, total: 100 },
        { topic: 'Arithmetic', score: 78, total: 100 },
      ],
      science: [
        { topic: 'Physics', score: 75, total: 100 },
        { topic: 'Chemistry', score: 74, total: 100 },
        { topic: 'Biology', score: 85, total: 100 },
      ],
      english: [
        { topic: 'Grammar', score: 80, total: 100 },
        { topic: 'Comprehension', score: 85, total: 100 },
        { topic: 'Writing', score: 82, total: 100 },
        { topic: 'Literature', score: 80, total: 100 },
      ],
    },
    aiTips: [
      'Good grades but low participation — build confidence with small group discussions first.',
      'Trigonometry: use step-by-step solved examples before attempting problems independently.',
      'Positive upward trend — reinforce with praise and incremental challenges.',
    ],
  },
];

// ============================================================
// Class Aggregate Data
// ============================================================

export const classData = {
  className: '10-A',
  totalStudents: 20,
  subjectAverages: {
    math: 72,
    science: 75,
    english: 68,
    hindi: 80,
    socialStudies: 71,
  },
  sportsAverages: {
    running: 70,
    cricket: 74,
    yoga: 62,
    kabaddi: 68,
  },
  topWeakTopics: [
    { topic: 'Trigonometry', subject: 'Math', avgScore: 52, studentsBelow60: 12 },
    { topic: 'Grammar', subject: 'English', avgScore: 55, studentsBelow60: 10 },
    { topic: 'Organic Chemistry', subject: 'Science', avgScore: 58, studentsBelow60: 8 },
    { topic: 'Map Work', subject: 'Social Studies', avgScore: 60, studentsBelow60: 7 },
    { topic: 'Yoga Flexibility', subject: 'Sports', avgScore: 56, studentsBelow60: 11 },
  ],
  atRiskStudents: [5, 7, 13, 17, 19],
  topPerformers: [10, 6, 2, 4, 14],
};

// ============================================================
// Landing Page — Features
// ============================================================

export const features = [
  {
    icon: '📊',
    title: 'Academic Deep-Dive',
    description:
      'Topic-level analysis across all subjects. Know exactly where each student struggles — not just the grade, but the WHY behind it.',
  },
  {
    icon: '🏃',
    title: 'Sports Assessment',
    description:
      'Track physical fitness, sport-specific skills, and stamina. Compare with age-appropriate national benchmarks.',
  },
  {
    icon: '🧠',
    title: 'AI-Powered Insights',
    description:
      'Get personalized improvement tips for each student. Our AI analyzes patterns and suggests actionable study plans.',
  },
  {
    icon: '📈',
    title: 'Trend Tracking',
    description:
      'See how every student progresses month by month. Spot improvements and regressions before report card day.',
  },
  {
    icon: '👨‍🏫',
    title: 'Teacher Dashboard',
    description:
      'Class-level weakness maps, at-risk alerts, and comparative analytics. Save hours of manual analysis.',
  },
  {
    icon: '👨‍👩‍👧',
    title: 'Parent Portal',
    description:
      "Parents see their child's strengths and get guided tips to support learning at home. In Hindi & English.",
  },
];

// ============================================================
// Landing Page — Pricing Plans
// ============================================================

export const pricingPlans = [
  {
    name: 'Starter',
    price: '₹0',
    period: '/month',
    description: 'Perfect for trying out ASTRA',
    features: [
      'Up to 50 students',
      'Basic academic tracking',
      '3 subjects',
      'Monthly reports',
      'Email support',
    ],
    highlighted: false,
    cta: 'Start Free',
  },
  {
    name: 'Standard',
    price: '₹2,999',
    period: '/month',
    description: 'For growing schools',
    features: [
      'Up to 500 students',
      'Full academic + sports tracking',
      'All subjects',
      'Weekly reports',
      'AI-powered tips',
      'Teacher dashboard',
      'Priority support',
    ],
    highlighted: true,
    cta: 'Get Started',
  },
  {
    name: 'Premium',
    price: '₹7,999',
    period: '/month',
    description: 'For large institutions',
    features: [
      'Unlimited students',
      'Everything in Standard',
      'Custom assessments',
      'Parent portal',
      'Admin portal',
      'API access',
      'Dedicated account manager',
      'On-site training',
    ],
    highlighted: false,
    cta: 'Contact Sales',
  },
];

// ============================================================
// Landing Page — Stats
// ============================================================

export const stats = [
  { label: 'Students Assessed', value: 15000, suffix: '+' },
  { label: 'Schools Onboarded', value: 120, suffix: '+' },
  { label: 'Weak Points Identified', value: 45000, suffix: '+' },
  { label: 'Improvement Rate', value: 87, suffix: '%' },
];

// ============================================================
// Landing Page — Testimonials
// ============================================================

export const testimonials = [
  {
    name: 'Dr. Priya Nair',
    role: 'Principal, DPS Pune',
    quote:
      'ASTRA transformed how we understand our students. We now catch learning gaps months before exams.',
    rating: 5,
  },
  {
    name: 'Rajesh Kumar',
    role: 'Sports Coach, KV Delhi',
    quote:
      "Finally a tool that treats sports as seriously as academics. My athletes' performance tracking is now data-driven.",
    rating: 5,
  },
  {
    name: 'Sunita Deshmukh',
    role: 'Parent',
    quote:
      'I can finally see exactly where my son needs help. The AI tips are surprisingly practical and helpful.',
    rating: 5,
  },
];

// ============================================================
// Landing Page — How It Works
// ============================================================

export const howItWorks = [
  {
    step: 1,
    title: 'Onboard Your School',
    description:
      'Sign up and add your classes, students, and subjects in minutes. We handle the setup.',
  },
  {
    step: 2,
    title: 'Conduct Assessments',
    description:
      'Use our question bank or upload your own tests. Students take assessments online or offline.',
  },
  {
    step: 3,
    title: 'AI Analyzes Results',
    description:
      'Our engine breaks down performance by topic, identifies weak points, and spots trends.',
  },
  {
    step: 4,
    title: 'Act on Insights',
    description:
      'Teachers get class weakness maps. Parents get tips. Students get personalized study plans.',
  },
];
