import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from './index';
import { createDailyStats, calculateDistance, validateDailyStats } from '../models/DailyStats';
import { saveDailyStats, getDailyStatsByDate } from '../services/storageService';
import './DataEntryForm.css';

/**
 * Data Entry Form Component
 * Allows users to manually enter daily fitness statistics
 */
const DataEntryForm = ({ strideLength = 0.75, onSave, initialData = null }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    steps: '',
    caloriesBurned: '',
    bodyWeight: '',
  });
  const [errors, setErrors] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Calculate distance walked based on steps and stride length
  const distanceWalked = formData.steps 
    ? calculateDistance(parseFloat(formData.steps) || 0, strideLength)
    : 0;

  // Load initial data if provided
  useEffect(() => {
    if (initialData) {
      setFormData({
        date: initialData.date || new Date().toISOString().split('T')[0],
        steps: initialData.steps?.toString() || '',
        caloriesBurned: initialData.caloriesBurned?.toString() || '',
        bodyWeight: initialData.bodyWeight?.toString() || '',
      });
    }
  }, [initialData]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors([]);
    setSuccessMessage('');
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSuccessMessage('');

    // Create stats object
    const stats = createDailyStats({
      date: formData.date,
      steps: parseFloat(formData.steps) || 0,
      caloriesBurned: parseFloat(formData.caloriesBurned) || 0,
      bodyWeight: parseFloat(formData.bodyWeight) || 0,
      distanceWalked: distanceWalked,
    });

    // Validate data
    const validation = validateDailyStats(stats);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSaving(true);

    try {
      // Check if data already exists for this date
      const existingData = await getDailyStatsByDate(formData.date);
      if (existingData) {
        stats.id = existingData.id;
        stats.createdAt = existingData.createdAt;
      }

      // Save to IndexedDB
      await saveDailyStats(stats);
      
      setSuccessMessage('Data saved successfully!');
      
      // Notify parent component
      if (onSave) {
        onSave(stats);
      }

      // Clear form after successful save (optional)
      // setFormData({
      //   date: new Date().toISOString().split('T')[0],
      //   steps: '',
      //   caloriesBurned: '',
      //   bodyWeight: '',
      // });
    } catch (error) {
      setErrors(['Failed to save data. Please try again.']);
      console.error('Error saving data:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card 
      title="Daily Stats Entry" 
      subtitle="Record your fitness data for the day"
      variant="primary"
    >
      <form onSubmit={handleSubmit} className="data-entry-form">
        {errors.length > 0 && (
          <div className="data-entry-form__errors">
            {errors.map((error, index) => (
              <p key={index} className="data-entry-form__error">{error}</p>
            ))}
          </div>
        )}

        {successMessage && (
          <div className="data-entry-form__success">
            {successMessage}
          </div>
        )}

        <div className="data-entry-form__grid">
          <Input
            label="Date"
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />

          <Input
            label="Daily Steps"
            type="number"
            name="steps"
            value={formData.steps}
            onChange={handleChange}
            placeholder="Enter steps"
            min="0"
            suffix="steps"
          />

          <Input
            label="Calories Burned"
            type="number"
            name="caloriesBurned"
            value={formData.caloriesBurned}
            onChange={handleChange}
            placeholder="Enter calories"
            min="0"
            suffix="kcal"
          />

          <Input
            label="Body Weight"
            type="number"
            name="bodyWeight"
            value={formData.bodyWeight}
            onChange={handleChange}
            placeholder="Enter weight"
            min="0"
            step="0.1"
            suffix="kg"
          />
        </div>

        <div className="data-entry-form__calculated">
          <div className="data-entry-form__distance">
            <span className="data-entry-form__distance-label">Distance Walked:</span>
            <span className="data-entry-form__distance-value">
              {distanceWalked.toFixed(2)} km
            </span>
          </div>
          <p className="data-entry-form__distance-info">
            Calculated using stride length: {strideLength}m
          </p>
        </div>

        <Button
          type="submit"
          variant="success"
          size="large"
          fullWidth
          loading={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save Daily Stats'}
        </Button>
      </form>
    </Card>
  );
};

export default DataEntryForm;
