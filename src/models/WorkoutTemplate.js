/**
 * WorkoutTemplate Data Model
 * Defines workout templates for each day of the week
 */

export const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const WorkoutTemplateSchema = {
  id: null, // Unique identifier
  dayOfWeek: null, // Day name (e.g., 'Monday')
  exercises: [], // Array of exercise objects
  createdAt: null, // Timestamp when template was created
  updatedAt: null, // Timestamp when template was last updated
};

export const ExerciseSchema = {
  id: null, // Unique identifier
  name: '', // Exercise name
  description: '', // Optional description
  sets: 0, // Number of sets
  reps: 0, // Reps per set
  duration: 0, // Duration in minutes (for time-based exercises)
  order: 0, // Display order
};

/**
 * Create a new WorkoutTemplate object
 * @param {Object} data - Optional data to override defaults
 * @returns {Object} - WorkoutTemplate object
 */
export const createWorkoutTemplate = (data = {}) => {
  const now = new Date();
  
  return {
    id: data.id || `template_${Date.now()}`,
    dayOfWeek: data.dayOfWeek || DAYS_OF_WEEK[now.getDay()],
    exercises: data.exercises || [],
    createdAt: data.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
    ...data,
  };
};

/**
 * Create a new Exercise object
 * @param {Object} data - Optional data to override defaults
 * @returns {Object} - Exercise object
 */
export const createExercise = (data = {}) => {
  return {
    id: data.id || `exercise_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: data.name || 'New Exercise',
    description: data.description || '',
    sets: data.sets || 3,
    reps: data.reps || 10,
    duration: data.duration || 0,
    order: data.order || 0,
    ...data,
  };
};

/**
 * Validate WorkoutTemplate data
 * @param {Object} template - WorkoutTemplate object to validate
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
export const validateWorkoutTemplate = (template) => {
  const errors = [];

  if (!template.dayOfWeek) {
    errors.push('Day of week is required');
  }

  if (!DAYS_OF_WEEK.includes(template.dayOfWeek)) {
    errors.push('Invalid day of week');
  }

  if (!Array.isArray(template.exercises)) {
    errors.push('Exercises must be an array');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Get default workout templates for all days
 * @returns {Array} - Array of default WorkoutTemplate objects
 */
export const getDefaultTemplates = () => {
  return DAYS_OF_WEEK.map((day, index) => {
    const defaultExercises = {
      Monday: [
        createExercise({ name: 'Squats', sets: 4, reps: 12, order: 0 }),
        createExercise({ name: 'Lunges', sets: 3, reps: 10, order: 1 }),
        createExercise({ name: 'Leg Press', sets: 3, reps: 12, order: 2 }),
        createExercise({ name: 'Calf Raises', sets: 4, reps: 15, order: 3 }),
      ],
      Tuesday: [
        createExercise({ name: 'Bench Press', sets: 4, reps: 10, order: 0 }),
        createExercise({ name: 'Incline Dumbbell Press', sets: 3, reps: 12, order: 1 }),
        createExercise({ name: 'Tricep Dips', sets: 3, reps: 12, order: 2 }),
        createExercise({ name: 'Push-ups', sets: 3, reps: 15, order: 3 }),
      ],
      Wednesday: [
        createExercise({ name: 'Rest Day', sets: 0, reps: 0, order: 0 }),
      ],
      Thursday: [
        createExercise({ name: 'Pull-ups', sets: 4, reps: 8, order: 0 }),
        createExercise({ name: 'Barbell Rows', sets: 4, reps: 10, order: 1 }),
        createExercise({ name: 'Bicep Curls', sets: 3, reps: 12, order: 2 }),
        createExercise({ name: 'Face Pulls', sets: 3, reps: 15, order: 3 }),
      ],
      Friday: [
        createExercise({ name: 'Shoulder Press', sets: 4, reps: 10, order: 0 }),
        createExercise({ name: 'Lateral Raises', sets: 3, reps: 12, order: 1 }),
        createExercise({ name: 'Plank', sets: 3, reps: 1, duration: 60, order: 2 }),
        createExercise({ name: 'Russian Twists', sets: 3, reps: 20, order: 3 }),
      ],
      Saturday: [
        createExercise({ name: 'Deadlifts', sets: 4, reps: 8, order: 0 }),
        createExercise({ name: 'Leg Curls', sets: 3, reps: 12, order: 1 }),
        createExercise({ name: 'Hip Thrusts', sets: 3, reps: 12, order: 2 }),
        createExercise({ name: 'Walking Lunges', sets: 3, reps: 10, order: 3 }),
      ],
      Sunday: [
        createExercise({ name: 'Rest Day', sets: 0, reps: 0, order: 0 }),
      ],
    };

    return createWorkoutTemplate({
      dayOfWeek: day,
      exercises: defaultExercises[day] || [],
    });
  });
};
