import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from './index';
import { 
  DAYS_OF_WEEK, 
  createWorkoutTemplate, 
  createExercise,
  getDefaultTemplates 
} from '../models/WorkoutTemplate';
import { 
  saveWorkoutTemplate, 
  getAllWorkoutTemplates,
  deleteWorkoutTemplate 
} from '../services/storageService';
import './WorkoutTemplateEditor.css';

/**
 * WorkoutTemplateEditor Component
 * Allows users to create and edit workout templates for each day
 */
const WorkoutTemplateEditor = ({ onClose, onSave }) => {
  const [templates, setTemplates] = useState({});
  const [selectedDay, setSelectedDay] = useState(DAYS_OF_WEEK[new Date().getDay()]);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
  }, []);

  // Load all templates
  const loadTemplates = async () => {
    try {
      const allTemplates = await getAllWorkoutTemplates();
      const templateMap = {};
      
      allTemplates.forEach((template) => {
        templateMap[template.dayOfWeek] = template;
      });
      
      // If no templates exist, create defaults
      if (Object.keys(templateMap).length === 0) {
        const defaultTemplates = getDefaultTemplates();
        for (const template of defaultTemplates) {
          await saveWorkoutTemplate(template);
          templateMap[template.dayOfWeek] = template;
        }
      }
      
      setTemplates(templateMap);
    } catch (error) {
      console.error('Error loading templates:', error);
      setErrorMessage('Failed to load templates');
    }
  };

  // Get current template for selected day
  const getCurrentTemplate = () => {
    return templates[selectedDay] || createWorkoutTemplate({ dayOfWeek: selectedDay });
  };

  // Handle exercise change
  const handleExerciseChange = (exerciseId, field, value) => {
    const currentTemplate = getCurrentTemplate();
    const updatedExercises = currentTemplate.exercises.map((exercise) => {
      if (exercise.id === exerciseId) {
        return { ...exercise, [field]: value };
      }
      return exercise;
    });

    setTemplates((prev) => ({
      ...prev,
      [selectedDay]: {
        ...currentTemplate,
        exercises: updatedExercises,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  // Add new exercise
  const handleAddExercise = () => {
    const currentTemplate = getCurrentTemplate();
    const newExercise = createExercise({
      order: currentTemplate.exercises.length,
    });

    setTemplates((prev) => ({
      ...prev,
      [selectedDay]: {
        ...currentTemplate,
        exercises: [...currentTemplate.exercises, newExercise],
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  // Remove exercise
  const handleRemoveExercise = (exerciseId) => {
    const currentTemplate = getCurrentTemplate();
    const updatedExercises = currentTemplate.exercises.filter(
      (exercise) => exercise.id !== exerciseId
    );

    setTemplates((prev) => ({
      ...prev,
      [selectedDay]: {
        ...currentTemplate,
        exercises: updatedExercises,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  // Save template
  const handleSaveTemplate = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const currentTemplate = getCurrentTemplate();
      await saveWorkoutTemplate(currentTemplate);
      setSuccessMessage('Template saved successfully!');
      
      if (onSave) {
        onSave(currentTemplate);
      }
    } catch (error) {
      console.error('Error saving template:', error);
      setErrorMessage('Failed to save template');
    } finally {
      setIsSaving(false);
    }
  };

  // Save all templates
  const handleSaveAll = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      for (const day of DAYS_OF_WEEK) {
        if (templates[day]) {
          await saveWorkoutTemplate(templates[day]);
        }
      }
      setSuccessMessage('All templates saved successfully!');
      
      if (onSave) {
        onSave();
      }
    } catch (error) {
      console.error('Error saving all templates:', error);
      setErrorMessage('Failed to save templates');
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to defaults
  const handleResetToDefaults = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Delete existing templates
      for (const day of DAYS_OF_WEEK) {
        if (templates[day]) {
          await deleteWorkoutTemplate(templates[day].id);
        }
      }

      // Create default templates
      const defaultTemplates = getDefaultTemplates();
      const templateMap = {};
      
      for (const template of defaultTemplates) {
        await saveWorkoutTemplate(template);
        templateMap[template.dayOfWeek] = template;
      }
      
      setTemplates(templateMap);
      setSuccessMessage('Reset to defaults successfully!');
    } catch (error) {
      console.error('Error resetting to defaults:', error);
      setErrorMessage('Failed to reset to defaults');
    } finally {
      setIsSaving(false);
    }
  };

  const currentTemplate = getCurrentTemplate();

  return (
    <Card 
      title="Workout Template Editor" 
      subtitle="Customize your weekly workout plan"
      variant="default"
    >
      <div className="workout-editor">
        {errorMessage && (
          <div className="workout-editor__error">{errorMessage}</div>
        )}

        {successMessage && (
          <div className="workout-editor__success">{successMessage}</div>
        )}

        {/* Day Selector */}
        <div className="workout-editor__days">
          {DAYS_OF_WEEK.map((day) => (
            <button
              key={day}
              className={`workout-editor__day-btn ${
                selectedDay === day ? 'workout-editor__day-btn--active' : ''
              }`}
              onClick={() => setSelectedDay(day)}
            >
              {day.slice(0, 3)}
            </button>
          ))}
        </div>

        {/* Current Day Editor */}
        <div className="workout-editor__content">
          <h3 className="workout-editor__day-title">{selectedDay}</h3>

          {/* Exercise List */}
          <div className="workout-editor__exercises">
            {currentTemplate.exercises.length === 0 ? (
              <p className="workout-editor__no-exercises">
                No exercises for this day. Add some exercises below.
              </p>
            ) : (
              currentTemplate.exercises.map((exercise, index) => (
                <div key={exercise.id} className="workout-editor__exercise">
                  <div className="workout-editor__exercise-header">
                    <span className="workout-editor__exercise-number">
                      {index + 1}
                    </span>
                    <Input
                      value={exercise.name}
                      onChange={(e) =>
                        handleExerciseChange(exercise.id, 'name', e.target.value)
                      }
                      placeholder="Exercise name"
                      className="workout-editor__exercise-name-input"
                    />
                    <Button
                      onClick={() => handleRemoveExercise(exercise.id)}
                      variant="danger"
                      size="small"
                      className="workout-editor__remove-btn"
                    >
                      ×
                    </Button>
                  </div>
                  <div className="workout-editor__exercise-details">
                    <Input
                      type="number"
                      value={exercise.sets}
                      onChange={(e) =>
                        handleExerciseChange(
                          exercise.id,
                          'sets',
                          parseInt(e.target.value) || 0
                        )
                      }
                      placeholder="Sets"
                      min="0"
                      className="workout-editor__detail-input"
                    />
                    <span className="workout-editor__detail-label">×</span>
                    <Input
                      type="number"
                      value={exercise.reps}
                      onChange={(e) =>
                        handleExerciseChange(
                          exercise.id,
                          'reps',
                          parseInt(e.target.value) || 0
                        )
                      }
                      placeholder="Reps"
                      min="0"
                      className="workout-editor__detail-input"
                    />
                    <span className="workout-editor__detail-label">or</span>
                    <Input
                      type="number"
                      value={exercise.duration}
                      onChange={(e) =>
                        handleExerciseChange(
                          exercise.id,
                          'duration',
                          parseInt(e.target.value) || 0
                        )
                      }
                      placeholder="Duration (min)"
                      min="0"
                      className="workout-editor__detail-input"
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Exercise Button */}
          <Button
            onClick={handleAddExercise}
            variant="primary"
            size="medium"
            fullWidth
            className="workout-editor__add-btn"
          >
            + Add Exercise
          </Button>
        </div>

        {/* Actions */}
        <div className="workout-editor__actions">
          <Button
            onClick={handleSaveTemplate}
            variant="success"
            size="medium"
            loading={isSaving}
          >
            Save {selectedDay}
          </Button>
          <Button
            onClick={handleSaveAll}
            variant="primary"
            size="medium"
            loading={isSaving}
          >
            Save All Days
          </Button>
          <Button
            onClick={handleResetToDefaults}
            variant="warning"
            size="medium"
            loading={isSaving}
          >
            Reset to Defaults
          </Button>
          <Button onClick={onClose} variant="ghost" size="medium">
            Close
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default WorkoutTemplateEditor;
