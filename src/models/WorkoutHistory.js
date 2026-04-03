/**
 * WorkoutHistory Data Model
 * Stores completed workout history with progress tracking
 */

export const WorkoutHistorySchema = {
  id: null, // Unique identifier
  date: null, // Date string (YYYY-MM-DD)
  dayOfWeek: null, // Day name (e.g., 'Monday')
  totalExercises: 0, // Total number of exercises for the day
  completedExercises: 0, // Number of completed exercises
  completionRate: 0, // Completion percentage (0-100)
  completedAt: null, // Timestamp when workout was completed
  createdAt: null, // Timestamp when record was created
};

/**
 * Create a new WorkoutHistory object
 * @param {Object} data - Optional data to override defaults
 * @returns {Object} - WorkoutHistory object
 */
export const createWorkoutHistory = (data = {}) => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  
  return {
    id: data.id || `history_${Date.now()}`,
    date: data.date || today,
    dayOfWeek: data.dayOfWeek || getDayOfWeekFromDate(data.date || today),
    totalExercises: data.totalExercises || 0,
    completedExercises: data.completedExercises || 0,
    completionRate: data.completionRate || calculateCompletionRate(
      data.completedExercises || 0,
      data.totalExercises || 0
    ),
    completedAt: data.completedAt || now.toISOString(),
    createdAt: data.createdAt || now.toISOString(),
    ...data,
  };
};

/**
 * Calculate completion rate
 * @param {number} completed - Number of completed exercises
 * @param {number} total - Total number of exercises
 * @returns {number} - Completion percentage (0-100)
 */
export const calculateCompletionRate = (completed, total) => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

/**
 * Get day of week from date string
 * @param {string} dateString - Date string (YYYY-MM-DD)
 * @returns {string} - Day name (e.g., 'Monday')
 */
export const getDayOfWeekFromDate = (dateString) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const date = new Date(dateString);
  return days[date.getDay()];
};

/**
 * Validate WorkoutHistory data
 * @param {Object} history - WorkoutHistory object to validate
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
export const validateWorkoutHistory = (history) => {
  const errors = [];

  if (!history.date) {
    errors.push('Date is required');
  }

  if (history.totalExercises < 0) {
    errors.push('Total exercises cannot be negative');
  }

  if (history.completedExercises < 0) {
    errors.push('Completed exercises cannot be negative');
  }

  if (history.completedExercises > history.totalExercises) {
    errors.push('Completed exercises cannot exceed total exercises');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Format completion rate for display
 * @param {number} completed - Number of completed exercises
 * @param {number} total - Total number of exercises
 * @returns {string} - Formatted string (e.g., "2/3 done")
 */
export const formatCompletionDisplay = (completed, total) => {
  return `${completed}/${total} done`;
};
