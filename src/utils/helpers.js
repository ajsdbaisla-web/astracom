/**
 * Get initials from a full name
 * @param {string} name - Full name
 * @returns {string} Initials (max 2 characters)
 */
export function getInitials(name) {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Generate a consistent color from a string (for avatars)
 * @param {string} str - Input string
 * @returns {string} HSL color string
 */
export function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 65%, 55%)`;
}

/**
 * Get score color based on value
 * @param {number} score - Score value (0-100)
 * @returns {string} CSS color variable name
 */
export function getScoreColor(score) {
  if (score >= 75) return 'var(--accent-green)';
  if (score >= 50) return 'var(--accent-amber)';
  return 'var(--accent-red)';
}

/**
 * Get score label based on value
 * @param {number} score - Score value (0-100)
 * @returns {string} Performance label
 */
export function getScoreLabel(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Good';
  if (score >= 60) return 'Average';
  if (score >= 40) return 'Below Average';
  return 'Needs Attention';
}

/**
 * Format a number with commas (Indian numbering)
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
export function formatNumber(num) {
  return num.toLocaleString('en-IN');
}

/**
 * Calculate class rank from students array
 * @param {Array} students - Array of student objects
 * @param {number} studentId - ID of the student
 * @param {string} field - Field to rank by ('academic.overall' or 'sports.overall')
 * @returns {number} Rank (1-based)
 */
export function calculateRank(students, studentId, field = 'academic.overall') {
  const sorted = [...students].sort((a, b) => {
    const aVal = field.split('.').reduce((obj, key) => obj[key], a);
    const bVal = field.split('.').reduce((obj, key) => obj[key], b);
    return bVal - aVal;
  });
  return sorted.findIndex(s => s.id === studentId) + 1;
}

/**
 * Smooth scroll to an element by ID
 * @param {string} elementId - ID of target element
 */
export function scrollToElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
