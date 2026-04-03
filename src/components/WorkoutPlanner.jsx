import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button } from './index';
import CircularProgress from './CircularProgress';
import { getWorkoutTemplateByDay, saveWorkoutHistory, getWorkoutHistoryByDate } from '../services/storageService';
import { createWorkoutHistory, formatCompletionDisplay } from '../models/WorkoutHistory';
import { DAYS_OF_WEEK } from '../models/WorkoutTemplate';
import './WorkoutPlanner.css';

/**
 * WorkoutPlanner Component
 * Displays today's workout with checkboxes and progress tracking
 */
const WorkoutPlanner = ({ onEditTemplate }) => {
  const [todayTemplate, setTodayTemplate] = useState(null);
  const [completedExercises, setCompletedExercises] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastResetDate, setLastResetDate] = useState(null);
  const [saveMessage, setSaveMessage] = useState('');

  // Get current day of week
  const getCurrentDay = useCallback(() => {
    const now = new Date();
    return DAYS_OF_WEEK[now.getDay()];
  }, []);

  // Get today's date string
  const getTodayDateString = useCallback(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  // Check if we need to reset (new day)
  const checkAndReset = useCallback(async () => {
    const today = getTodayDateString();
    
    if (lastResetDate && lastResetDate !== today) {
      // Save yesterday's progress to history
      if (todayTemplate && todayTemplate.exercises.length > 0) {
        const completedCount = Object.values(completedExercises).filter(Boolean).length;
        const totalCount = todayTemplate.exercises.length;
        
        const history = createWorkoutHistory({
          date: lastResetDate,
          dayOfWeek: getCurrentDay(),
          totalExercises: totalCount,
          completedExercises: completedCount,
          completionRate: Math.round((completedCount / totalCount) * 100),
        });
        
        try {
          await saveWorkoutHistory(history);
        } catch (error) {
          console.error('Error saving workout history:', error);
        }
      }
      
      // Reset checkboxes for new day
      setCompletedExercises({});
    }
    
    setLastResetDate(today);
  }, [lastResetDate, todayTemplate, completedExercises, getTodayDateString, getCurrentDay]);

  // Load today's workout template
  const loadTodayWorkout = useCallback(async () => {
    try {
      setIsLoading(true);
      const day = getCurrentDay();
      const template = await getWorkoutTemplateByDay(day);
      setTodayTemplate(template);
      
      // Load saved completion state for today
      const today = getTodayDateString();
      const savedHistory = await getWorkoutHistoryByDate(today);
      
      if (savedHistory) {
        // Restore completion state from history
        const restoredState = {};
        if (template && template.exercises) {
          template.exercises.forEach((exercise, index) => {
            restoredState[exercise.id] = index < savedHistory.completedExercises;
          });
        }
        setCompletedExercises(restoredState);
      }
    } catch (error) {
      console.error('Error loading today workout:', error);
    } finally {
      setIsLoading(false);
    }
  }, [getCurrentDay, getTodayDateString]);

  // Load data on mount
  useEffect(() => {
    loadTodayWorkout();
  }, [loadTodayWorkout]);

  // Check for day change periodically
  useEffect(() => {
    const checkInterval = setInterval(() => {
      checkAndReset();
    }, 60000); // Check every minute

    return () => clearInterval(checkInterval);
  }, [checkAndReset]);

  // Handle exercise checkbox toggle
  const handleToggleExercise = (exerciseId) => {
    setCompletedExercises((prev) => ({
      ...prev,
      [exerciseId]: !prev[exerciseId],
    }));
    setSaveMessage('');
  };

  // Save progress to IndexedDB
  const handleSaveProgress = async () => {
    if (!todayTemplate || todayTemplate.exercises.length === 0) {
      setSaveMessage('No workout to save');
      return;
    }

    setIsSaving(true);
    setSaveMessage('');

    try {
      const completedCount = Object.values(completedExercises).filter(Boolean).length;
      const totalCount = todayTemplate.exercises.length;
      const today = getTodayDateString();

      const history = createWorkoutHistory({
        date: today,
        dayOfWeek: getCurrentDay(),
        totalExercises: totalCount,
        completedExercises: completedCount,
        completionRate: Math.round((completedCount / totalCount) * 100),
      });

      await saveWorkoutHistory(history);
      setSaveMessage('Progress saved successfully!');
    } catch (error) {
      console.error('Error saving progress:', error);
      // Provide user feedback based on the error type
      const message = error.message.includes('QuotaExceededError') 
        ? 'Storage full. Please delete old workouts.' 
        : error.message.includes('ConstraintError')
        ? 'Duplicate entry detected. Please try again.'
        : 'Failed to save progress';
      setSaveMessage(message);
    } finally {
      setIsSaving(false);
    }
  };

  // Calculate progress
  const getProgress = () => {
    if (!todayTemplate || !todayTemplate.exercises) {
      return { completed: 0, total: 0 };
    }
    
    const total = todayTemplate.exercises.length;
    const completed = Object.values(completedExercises).filter(Boolean).length;
    
    return { completed, total };
  };

  const progress = getProgress();
  const currentDay = getCurrentDay();

  if (isLoading) {
    return (
      <Card title="Today's Workout" subtitle={currentDay} variant="primary">
        <div className="workout-planner__loading">
          <div className="workout-planner__spinner"></div>
          <p>Loading workout...</p>
        </div>
      </Card>
    );
  }

  if (!todayTemplate || !todayTemplate.exercises || todayTemplate.exercises.length === 0) {
    return (
      <Card title="Today's Workout" subtitle={currentDay} variant="primary">
        <div className="workout-planner__empty">
          <p>No workout scheduled for today.</p>
          <Button onClick={onEditTemplate} variant="primary" size="small">
            Create Workout Template
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Today's Workout" subtitle={currentDay} variant="primary">
      <div className="workout-planner">
        {/* Progress Section */}
        <div className="workout-planner__progress">
          <CircularProgress
            completed={progress.completed}
            total={progress.total}
            size={100}
            strokeWidth={6}
            label="completed"
          />
          <div className="workout-planner__progress-info">
            <span className="workout-planner__progress-text">
              {formatCompletionDisplay(progress.completed, progress.total)}
            </span>
            <span className="workout-planner__progress-subtitle">
              exercises completed
            </span>
          </div>
        </div>

        {/* Save Message */}
        {saveMessage && (
          <div className={`workout-planner__message ${
            saveMessage.includes('success') ? 'workout-planner__message--success' : 'workout-planner__message--error'
          }`}>
            {saveMessage}
          </div>
        )}

        {/* Exercise List */}
        <div className="workout-planner__exercises">
          {todayTemplate.exercises.map((exercise) => (
            <div
              key={exercise.id}
              className={`workout-planner__exercise ${
                completedExercises[exercise.id] ? 'workout-planner__exercise--completed' : ''
              }`}
              onClick={() => handleToggleExercise(exercise.id)}
            >
              <div className="workout-planner__checkbox">
                <input
                  type="checkbox"
                  checked={completedExercises[exercise.id] || false}
                  onChange={() => handleToggleExercise(exercise.id)}
                  onClick={(e) => e.stopPropagation()}
                />
                <span className="workout-planner__checkmark"></span>
              </div>
              <div className="workout-planner__exercise-info">
                <span className="workout-planner__exercise-name">{exercise.name}</span>
                <span className="workout-planner__exercise-details">
                  {exercise.sets > 0 && exercise.reps > 0
                    ? `${exercise.sets} sets × ${exercise.reps} reps`
                    : exercise.duration > 0
                    ? `${exercise.duration} minutes`
                    : 'Rest day'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="workout-planner__actions">
          <Button 
            onClick={handleSaveProgress} 
            variant="success" 
            size="medium"
            loading={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Progress'}
          </Button>
          <Button onClick={onEditTemplate} variant="ghost" size="medium">
            Edit Template
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default WorkoutPlanner;
