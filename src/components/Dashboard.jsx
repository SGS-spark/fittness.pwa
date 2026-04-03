import React, { useState, useEffect } from 'react';
import { Card, DataEntryForm, Settings, WorkoutPlanner, WorkoutTemplateEditor, Trends, ActiveSession, FireGlassWidget, VegetarianNutritionLab } from './index';
import { useFitnessData } from '../hooks/useFitnessData';
import './Dashboard.css';

/**
 * Dashboard Component
 * Main layout for the fitness dashboard
 */
const Dashboard = () => {
  const {
    dailyStats,
    strideLength,
    isLoading,
    error,
    updateStrideLength,
    refreshStats,
    getTodayStats,
    getTotalStats,
    getAverageStats,
    workoutHistory,
    saveDailyStats,
  } = useFitnessData();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  // PWA Install prompt handler
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  // Listen for navigation events from Settings
  useEffect(() => {
    const handleNavigate = (event) => {
      if (event.detail === 'nutrition') {
        setActiveTab('nutrition');
      }
    };
    window.addEventListener('navigate', handleNavigate);
    return () => window.removeEventListener('navigate', handleNavigate);
  }, []);

  // Handle data save
  const handleDataSave = async () => {
    await refreshStats();
  };

  // Handle stride length change
  const handleStrideLengthChange = async (newStrideLength) => {
    await updateStrideLength(newStrideLength);
  };

  // Handle template editor open
  const handleOpenTemplateEditor = () => {
    setShowTemplateEditor(true);
  };

  // Handle template editor close
  const handleCloseTemplateEditor = () => {
    setShowTemplateEditor(false);
  };

  // Handle template save
  const handleTemplateSave = () => {
    // Refresh workout planner data
    setShowTemplateEditor(false);
  };

  // Handle logging active session to daily stats
  const handleLogToDailyStats = async (sessionData) => {
    const today = new Date().toISOString().split('T')[0];
    const existingStats = dailyStats.find(stat => stat.date === today);
    
    const updatedStats = {
      date: today,
      steps: (existingStats?.steps || 0) + (sessionData.steps || 0),
      caloriesBurned: (existingStats?.caloriesBurned || 0) + (sessionData.caloriesBurned || 0),
      distanceWalked: (existingStats?.distanceWalked || 0) + (sessionData.distanceWalked || 0),
      bodyWeight: existingStats?.bodyWeight || 0,
    };
    
    await saveDailyStats(updatedStats);
    await refreshStats();
  };

  // Get stats
  const todayStats = getTodayStats();
  const totalStats = getTotalStats();
  const averageStats = getAverageStats();

  // Loading state
  if (isLoading) {
    return (
      <div className="dashboard">
        <div className="dashboard__loading">
          <div className="dashboard__spinner"></div>
          <p>Loading your fitness data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="dashboard">
        <div className="dashboard__error">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard__header">
        <div className="dashboard__header-content">
          <h1 className="dashboard__title">Fitness Dashboard</h1>
          <p className="dashboard__subtitle">Track your daily fitness journey</p>
        </div>
        <button 
          className="dashboard__refresh-btn" 
          onClick={() => window.location.reload()}
          title="Refresh"
        >
          ↻
        </button>
        {deferredPrompt && (
          <button 
            className="dashboard__refresh-btn dashboard__install-btn" 
            onClick={handleInstall}
            title="Install App"
          >
            ⬇
          </button>
        )}
      </header>

      {/* Navigation */}
      <nav className="dashboard__nav">
        <button
          className={`dashboard__nav-btn ${activeTab === 'dashboard' ? 'dashboard__nav-btn--active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`dashboard__nav-btn ${activeTab === 'workout' ? 'dashboard__nav-btn--active' : ''}`}
          onClick={() => setActiveTab('workout')}
        >
          Workout
        </button>
        <button
          className={`dashboard__nav-btn ${activeTab === 'entry' ? 'dashboard__nav-btn--active' : ''}`}
          onClick={() => setActiveTab('entry')}
        >
          Data Entry
        </button>
        <button
          className={`dashboard__nav-btn ${activeTab === 'settings' ? 'dashboard__nav-btn--active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
        <button
          className={`dashboard__nav-btn dashboard__nav-btn--go ${activeTab === 'go' ? 'dashboard__nav-btn--active' : ''}`}
          onClick={() => setActiveTab('go')}
        >
          Go
        </button>
        <button
          className={`dashboard__nav-btn ${activeTab === 'nutrition' ? 'dashboard__nav-btn--active' : ''}`}
          onClick={() => setActiveTab('nutrition')}
        >
          🥗 Nutrition
        </button>
      </nav>

      {/* Main Content */}
      <main className="dashboard__content">
        {activeTab === 'dashboard' && (
          <>
            {/* Fire Streak Widget */}
            <section className="dashboard__streak">
              <FireGlassWidget dailyStats={dailyStats} />
            </section>

            {/* Stats Overview */}
            <section className="dashboard__stats">
              <Card variant="primary" className="dashboard__stat-card">
                <div className="dashboard__stat">
                  <span className="dashboard__stat-label">Today's Steps</span>
                  <span className="dashboard__stat-value">
                    {todayStats?.steps?.toLocaleString() || '0'}
                  </span>
                </div>
              </Card>

              <Card variant="success" className="dashboard__stat-card">
                <div className="dashboard__stat">
                  <span className="dashboard__stat-label">Today's Distance</span>
                  <span className="dashboard__stat-value">
                    {todayStats?.distanceWalked?.toFixed(2) || '0.00'} km
                  </span>
                </div>
              </Card>

              <Card variant="warning" className="dashboard__stat-card dashboard__stat-card--fire">
                <div className="dashboard__stat">
                  <span className="dashboard__stat-label">Today's Calories</span>
                  <span className="dashboard__stat-value">
                    {todayStats?.caloriesBurned?.toLocaleString() || '0'}
                  </span>
                </div>
                <div className="dashboard__fire-glow"></div>
              </Card>

              <Card variant="default" className="dashboard__stat-card">
                <div className="dashboard__stat">
                  <span className="dashboard__stat-label">Body Weight</span>
                  <span className="dashboard__stat-value">
                    {todayStats?.bodyWeight?.toFixed(1) || '0.0'} kg
                  </span>
                </div>
              </Card>
            </section>

            {/* Workout Planner */}
            <section className="dashboard__workout">
              <WorkoutPlanner onEditTemplate={handleOpenTemplateEditor} />
            </section>

            {/* Summary Stats */}
            <section className="dashboard__summary">
              <Card title="Overall Statistics" subtitle="Your fitness journey so far">
                <div className="dashboard__summary-grid">
                  <div className="dashboard__summary-item">
                    <span className="dashboard__summary-label">Total Days Tracked</span>
                    <span className="dashboard__summary-value">{totalStats.totalDays}</span>
                  </div>
                  <div className="dashboard__summary-item">
                    <span className="dashboard__summary-label">Total Steps</span>
                    <span className="dashboard__summary-value">{totalStats.totalSteps.toLocaleString()}</span>
                  </div>
                  <div className="dashboard__summary-item">
                    <span className="dashboard__summary-label">Total Distance</span>
                    <span className="dashboard__summary-value">{totalStats.totalDistance.toFixed(2)} km</span>
                  </div>
                  <div className="dashboard__summary-item">
                    <span className="dashboard__summary-label">Total Calories</span>
                    <span className="dashboard__summary-value">{totalStats.totalCalories.toLocaleString()}</span>
                  </div>
                  <div className="dashboard__summary-item">
                    <span className="dashboard__summary-label">Avg Steps/Day</span>
                    <span className="dashboard__summary-value">{averageStats.avgSteps.toLocaleString()}</span>
                  </div>
                  <div className="dashboard__summary-item">
                    <span className="dashboard__summary-label">Avg Distance/Day</span>
                    <span className="dashboard__summary-value">{averageStats.avgDistance.toFixed(2)} km</span>
                  </div>
                </div>
              </Card>
            </section>

            {/* Trends Section */}
            <section className="dashboard__trends">
              <Trends dailyStats={dailyStats} workoutHistory={workoutHistory} />
            </section>

            {/* Recent Entries */}
            <section className="dashboard__recent">
              <Card title="Recent Entries" subtitle="Your last 7 days">
                {dailyStats.length === 0 ? (
                  <p className="dashboard__no-data">No data yet. Start tracking your fitness today!</p>
                ) : (
                  <div className="dashboard__recent-list">
                    {dailyStats
                      .sort((a, b) => new Date(b.date) - new Date(a.date))
                      .slice(0, 7)
                      .map((stat) => (
                        <div key={stat.id} className="dashboard__recent-item">
                          <div className="dashboard__recent-date">
                            {new Date(stat.date).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </div>
                          <div className="dashboard__recent-stats">
                            <span>{stat.steps?.toLocaleString() || 0} steps</span>
                            <span>{stat.distanceWalked?.toFixed(2) || 0} km</span>
                            <span>{stat.caloriesBurned?.toLocaleString() || 0} kcal</span>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </Card>
            </section>
          </>
        )}

        {activeTab === 'workout' && (
          <section className="dashboard__workout-section">
            {showTemplateEditor ? (
              <WorkoutTemplateEditor
                onClose={handleCloseTemplateEditor}
                onSave={handleTemplateSave}
              />
            ) : (
              <WorkoutPlanner onEditTemplate={handleOpenTemplateEditor} />
            )}
          </section>
        )}

        {activeTab === 'entry' && (
          <section className="dashboard__entry">
            <DataEntryForm
              strideLength={strideLength}
              onSave={handleDataSave}
            />
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="dashboard__settings">
            <Settings onStrideLengthChange={handleStrideLengthChange} />
          </section>
        )}

        {activeTab === 'go' && (
          <section className="dashboard__active-session">
            <ActiveSession
              onLogToDailyStats={handleLogToDailyStats}
              strideLength={strideLength}
            />
          </section>
        )}

        {activeTab === 'nutrition' && (
          <section className="dashboard__nutrition">
            <VegetarianNutritionLab onBack={() => setActiveTab('settings')} />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="dashboard__footer">
        <p>Fitness Dashboard &copy; {new Date().getFullYear()}</p>
        <p className="dashboard__footer-info">
          Stride Length: {strideLength}m | Total Entries: {dailyStats.length}
        </p>
      </footer>
    </div>
  );
};

export default Dashboard;
