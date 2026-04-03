import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from './index';
import { saveSetting, getSetting, getAllDailyStats, getAllWorkoutHistory, getAllWorkoutTemplates, saveDailyStats, saveWorkoutHistory, saveWorkoutTemplate } from '../services/storageService';
import './Settings.css';

/**
 * Settings Component
 * Allows users to configure stride length and other settings
 */
const Settings = ({ onStrideLengthChange }) => {
  const [strideLength, setStrideLength] = useState(0.75);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedStrideLength = await getSetting('strideLength', 0.75);
        setStrideLength(savedStrideLength);
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    loadSettings();
  }, []);

  // Handle stride length change
  const handleStrideLengthChange = (e) => {
    const value = parseFloat(e.target.value) || 0;
    setStrideLength(value);
    setSuccessMessage('');
    setErrorMessage('');
  };

  // Save settings
  const handleSave = async () => {
    if (strideLength <= 0) {
      setErrorMessage('Stride length must be greater than 0');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      await saveSetting('strideLength', strideLength);
      setSuccessMessage('Settings saved successfully!');
      
      // Notify parent component
      if (onStrideLengthChange) {
        onStrideLengthChange(strideLength);
      }
    } catch (error) {
      setErrorMessage('Failed to save settings. Please try again.');
      console.error('Error saving settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Export all data as JSON
  const handleExportData = async () => {
    try {
      const dailyStats = await getAllDailyStats();
      const workoutHistory = await getAllWorkoutHistory();
      const workoutTemplates = await getAllWorkoutTemplates();
      const strideLengthSetting = await getSetting('strideLength', 0.75);

      const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        data: {
          dailyStats,
          workoutHistory,
          workoutTemplates,
          settings: {
            strideLength: strideLengthSetting
          }
        }
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fitness-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setSuccessMessage('Data exported successfully!');
    } catch (error) {
      setErrorMessage('Failed to export data. Please try again.');
      console.error('Error exporting data:', error);
    }
  };

  // Import data from JSON file
  const handleImportData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importData = JSON.parse(e.target.result);
        
        if (!importData.data) {
          setErrorMessage('Invalid backup file format');
          return;
        }

        // Import daily stats
        if (importData.data.dailyStats) {
          for (const stat of importData.data.dailyStats) {
            await saveDailyStats(stat);
          }
        }

        // Import workout history
        if (importData.data.workoutHistory) {
          for (const history of importData.data.workoutHistory) {
            await saveWorkoutHistory(history);
          }
        }

        // Import workout templates
        if (importData.data.workoutTemplates) {
          for (const template of importData.data.workoutTemplates) {
            await saveWorkoutTemplate(template);
          }
        }

        // Import settings
        if (importData.data.settings?.strideLength) {
          await saveSetting('strideLength', importData.data.settings.strideLength);
          setStrideLength(importData.data.settings.strideLength);
          if (onStrideLengthChange) {
            onStrideLengthChange(importData.data.settings.strideLength);
          }
        }

        setSuccessMessage('Data imported successfully! Please refresh the app.');
      } catch (error) {
        setErrorMessage('Failed to import data. Please check the file format.');
        console.error('Error importing data:', error);
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  // Nuclear Delete - wipe all data
  const handleNuclearDelete = async () => {
    if (deleteConfirmText !== 'DELETE') {
      setErrorMessage('Please type DELETE to confirm');
      return;
    }

    try {
      // Clear IndexedDB
      const databases = await indexedDB.databases();
      for (const db of databases) {
        if (db.name === 'FitnessDashboardDB') {
          indexedDB.deleteDatabase(db.name);
        }
      }

      // Clear localStorage
      localStorage.clear();

      // Reload the app
      window.location.reload();
    } catch (error) {
      setErrorMessage('Failed to delete data. Please try again.');
      console.error('Error deleting data:', error);
    }
  };

  return (
    <Card 
      title="Settings" 
      subtitle="Configure your fitness tracking preferences"
      variant="default"
    >
      <div className="settings">
        {errorMessage && (
          <div className="settings__error">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="settings__success">
            {successMessage}
          </div>
        )}

        <div className="settings__field">
          <Input
            label="Stride Length"
            type="number"
            name="strideLength"
            value={strideLength}
            onChange={handleStrideLengthChange}
            placeholder="Enter stride length"
            min="0.1"
            max="2.0"
            step="0.01"
            suffix="meters"
          />
          <p className="settings__hint">
            Average stride length is 0.75m for adults. Adjust based on your height and walking style.
          </p>
        </div>

        <div className="settings__info">
          <h4 className="settings__info-title">How is distance calculated?</h4>
          <p className="settings__info-text">
            Distance (km) = Steps × Stride Length (m) ÷ 1000
          </p>
          <p className="settings__info-example">
            Example: 10,000 steps × 0.75m = 7,500m = 7.5 km
          </p>
        </div>

        <Button
          onClick={handleSave}
          variant="primary"
          size="large"
          fullWidth
          loading={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save Settings'}
        </Button>

        {/* Vegetarian Nutrition Lab Section */}
        <div className="settings__section">
          <h4 className="settings__section-title">Nutrition</h4>
          
          <Button
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'nutrition' }))}
            variant="primary"
            size="medium"
            fullWidth
            className="settings__nutrition-btn"
          >
            🥗 Vegetarian Nutrition Lab
          </Button>
          
          <p className="settings__hint">
            Explore locally available vegetarian foods from Hyderabad with nutrient information.
          </p>
        </div>

        {/* Data Management Section */}
        <div className="settings__section">
          <h4 className="settings__section-title">Data Management</h4>
          
          <div className="settings__button-group">
            <Button
              onClick={handleExportData}
              variant="cta"
              size="medium"
              className="settings__export-btn"
            >
              Export Data
            </Button>
            
            <label className="settings__import-label">
              <Button
                as="span"
                variant="secondary"
                size="medium"
                className="settings__import-btn"
              >
                Import Data
              </Button>
              <input
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="settings__import-input"
              />
            </label>
          </div>
          
          <p className="settings__hint">
            Export your data as a JSON backup file. Import to restore or merge history.
          </p>
        </div>

        {/* Nuclear Delete Section */}
        <div className="settings__section settings__section--danger">
          <h4 className="settings__section-title">Danger Zone</h4>
          
          {!showDeleteConfirm ? (
            <Button
              onClick={() => setShowDeleteConfirm(true)}
              variant="danger"
              size="medium"
              className="settings__delete-btn"
            >
              Nuclear Delete
            </Button>
          ) : (
            <div className="settings__delete-confirm">
              <p className="settings__delete-warning">
                This will permanently delete ALL your data. This action cannot be undone.
              </p>
              <Input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Type DELETE to confirm"
                className="settings__delete-input"
              />
              <div className="settings__delete-actions">
                <Button
                  onClick={handleNuclearDelete}
                  variant="danger"
                  size="medium"
                  disabled={deleteConfirmText !== 'DELETE'}
                >
                  Confirm Delete
                </Button>
                <Button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmText('');
                  }}
                  variant="secondary"
                  size="medium"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default Settings;
