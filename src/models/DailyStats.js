/**
 * DailyStats Data Model
 * Extensible data structure for storing daily fitness statistics
 */

export const DailyStatsSchema = {
  id: null, // Unique identifier (timestamp-based)
  date: null, // Date string (YYYY-MM-DD)
  steps: 0, // Daily steps count
  caloriesBurned: 0, // Calories burned
  bodyWeight: 0, // Body weight in kg
  distanceWalked: 0, // Calculated distance in km
  createdAt: null, // Timestamp when record was created
  updatedAt: null, // Timestamp when record was last updated
};

/**
 * Create a new DailyStats object with default values
 * @param {Object} data - Optional data to override defaults
 * @returns {Object} - DailyStats object
 */
export const createDailyStats = (data = {}) => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  
  return {
    id: data.id || Date.now().toString(),
    date: data.date || today,
    steps: data.steps || 0,
    caloriesBurned: data.caloriesBurned || 0,
    bodyWeight: data.bodyWeight || 0,
    distanceWalked: data.distanceWalked || 0,
    createdAt: data.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
    ...data,
  };
};

/**
 * Validate DailyStats data
 * @param {Object} stats - DailyStats object to validate
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
export const validateDailyStats = (stats) => {
  const errors = [];

  if (stats.steps < 0) {
    errors.push('Steps cannot be negative');
  }

  if (stats.caloriesBurned < 0) {
    errors.push('Calories burned cannot be negative');
  }

  if (stats.bodyWeight < 0) {
    errors.push('Body weight cannot be negative');
  }

  if (!stats.date) {
    errors.push('Date is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Calculate distance walked based on steps and stride length
 * @param {number} steps - Number of steps
 * @param {number} strideLength - Stride length in meters (default 0.75m)
 * @returns {number} - Distance in kilometers
 */
export const calculateDistance = (steps, strideLength = 0.75) => {
  const distanceMeters = steps * strideLength;
  const distanceKm = distanceMeters / 1000;
  return Math.round(distanceKm * 100) / 100; // Round to 2 decimal places
};
