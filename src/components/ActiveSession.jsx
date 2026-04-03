import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, Button } from './index';
import './ActiveSession.css';

/**
 * ActiveSession Component
 * High-energy "Active Mode" screen for tracking live workout data
 */
const ActiveSession = ({ onLogToDailyStats, strideLength = 0.75 }) => {
  // Stopwatch state
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const startTimeRef = useRef(null);
  const animationFrameRef = useRef(null);

  // GPS state
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [currentPace, setCurrentPace] = useState(0);
  const [totalDistance, setTotalDistance] = useState(0);
  const [isGpsActive, setIsGpsActive] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const lastPositionRef = useRef(null);
  const watchIdRef = useRef(null);

  // Rest timer state
  const [restTime, setRestTime] = useState(60);
  const [isResting, setIsResting] = useState(false);
  const restIntervalRef = useRef(null);

  // Set counter
  const [setCount, setSetCount] = useState(0);

  // Session summary
  const [showSummary, setShowSummary] = useState(false);
  const [sessionStats, setSessionStats] = useState(null);

  // Format time as HH:MM:SS
  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Format pace as min:sec per km
  const formatPace = (paceMinPerKm) => {
    if (paceMinPerKm === 0 || !isFinite(paceMinPerKm)) return '0:00';
    const minutes = Math.floor(paceMinPerKm);
    const seconds = Math.round((paceMinPerKm - minutes) * 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Stopwatch animation loop
  const updateStopwatch = useCallback(() => {
    if (startTimeRef.current) {
      const now = Date.now();
      setElapsedTime(now - startTimeRef.current);
      animationFrameRef.current = requestAnimationFrame(updateStopwatch);
    }
  }, []);

  // Start stopwatch
  const startStopwatch = () => {
    if (!isRunning) {
      startTimeRef.current = Date.now() - elapsedTime;
      setIsRunning(true);
      animationFrameRef.current = requestAnimationFrame(updateStopwatch);
    }
  };

  // Stop stopwatch
  const stopStopwatch = () => {
    if (isRunning) {
      setIsRunning(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  };

  // Reset stopwatch
  const resetStopwatch = () => {
    stopStopwatch();
    setElapsedTime(0);
    startTimeRef.current = null;
  };

  // GPS success handler
  const handleGpsSuccess = useCallback((position) => {
    const { latitude, longitude, speed } = position.coords;
    
    // Calculate speed in km/h (speed from GPS is in m/s)
    const speedKmh = speed ? speed * 3.6 : 0;
    setCurrentSpeed(speedKmh);

    // Calculate pace (min/km)
    const paceMinPerKm = speedKmh > 0 ? 60 / speedKmh : 0;
    setCurrentPace(paceMinPerKm);

    // Calculate distance if we have a previous position
    if (lastPositionRef.current) {
      const prevLat = lastPositionRef.current.latitude;
      const prevLon = lastPositionRef.current.longitude;
      
      // Haversine formula for distance
      const R = 6371; // Earth's radius in km
      const dLat = (latitude - prevLat) * Math.PI / 180;
      const dLon = (longitude - prevLon) * Math.PI / 180;
      const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(prevLat * Math.PI / 180) * Math.cos(latitude * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;

      setTotalDistance(prev => prev + distance);
    }

    lastPositionRef.current = { latitude, longitude };
    setIsGpsActive(true);
    setGpsError(null);
  }, []);

  // GPS error handler
  const handleGpsError = useCallback((error) => {
    let errorMessage = 'GPS error';
    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = 'GPS permission denied';
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage = 'GPS position unavailable';
        break;
      case error.TIMEOUT:
        errorMessage = 'GPS timeout';
        break;
      default:
        errorMessage = 'GPS error';
    }
    setGpsError(errorMessage);
    setIsGpsActive(false);
  }, []);

  // Start GPS tracking
  const startGps = () => {
    if ('geolocation' in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        handleGpsSuccess,
        handleGpsError,
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000
        }
      );
    } else {
      setGpsError('Geolocation not supported');
    }
  };

  // Stop GPS tracking
  const stopGps = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsGpsActive(false);
  };

  // Start rest timer
  const startRestTimer = () => {
    if (!isResting) {
      setIsResting(true);
      setRestTime(60);
      
      restIntervalRef.current = setInterval(() => {
        setRestTime(prev => {
          if (prev <= 1) {
            clearInterval(restIntervalRef.current);
            setIsResting(false);
            
            // Trigger haptic feedback
            if ('vibrate' in navigator) {
              navigator.vibrate([200, 100, 200]);
            }
            
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  // Cancel rest timer
  const cancelRestTimer = () => {
    if (restIntervalRef.current) {
      clearInterval(restIntervalRef.current);
    }
    setIsResting(false);
    setRestTime(60);
  };

  // Increment set count
  const incrementSet = () => {
    setSetCount(prev => prev + 1);
  };

  // Finish workout
  const finishWorkout = () => {
    stopStopwatch();
    stopGps();
    cancelRestTimer();

    const totalMinutes = elapsedTime / 60000;
    const avgSpeed = totalMinutes > 0 ? (totalDistance / (totalMinutes / 60)) : 0;

    setSessionStats({
      totalTime: elapsedTime,
      totalDistance: totalDistance,
      avgSpeed: avgSpeed,
      setCount: setCount
    });

    setShowSummary(true);
  };

  // Log to daily stats
  const handleLogToDailyStats = () => {
    if (sessionStats && onLogToDailyStats) {
      const totalMinutes = sessionStats.totalTime / 60000;
      
      // Estimate calories (rough calculation: ~8 calories per minute of moderate exercise)
      const estimatedCalories = Math.round(totalMinutes * 8);
      
      // Estimate steps based on distance and stride length
      const estimatedSteps = Math.round((sessionStats.totalDistance * 1000) / strideLength);

      onLogToDailyStats({
        steps: estimatedSteps,
        caloriesBurned: estimatedCalories,
        distanceWalked: sessionStats.totalDistance
      });
    }

    setShowSummary(false);
    resetStopwatch();
    setTotalDistance(0);
    setSetCount(0);
    setSessionStats(null);
  };

  // Start GPS on mount
  useEffect(() => {
    startGps();

    return () => {
      stopGps();
      if (restIntervalRef.current) {
        clearInterval(restIntervalRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Session Summary Modal
  if (showSummary && sessionStats) {
    return (
      <div className="active-session">
        <Card className="active-session__summary-card">
          <h2 className="active-session__summary-title">Workout Complete!</h2>
          
          <div className="active-session__summary-stats">
            <div className="active-session__summary-item">
              <span className="active-session__summary-label">Total Time</span>
              <span className="active-session__summary-value">
                {formatTime(sessionStats.totalTime)}
              </span>
            </div>
            
            <div className="active-session__summary-item">
              <span className="active-session__summary-label">Distance</span>
              <span className="active-session__summary-value">
                {sessionStats.totalDistance.toFixed(2)} km
              </span>
            </div>
            
            <div className="active-session__summary-item">
              <span className="active-session__summary-label">Avg Speed</span>
              <span className="active-session__summary-value">
                {sessionStats.avgSpeed.toFixed(1)} km/h
              </span>
            </div>
            
            <div className="active-session__summary-item">
              <span className="active-session__summary-label">Sets Completed</span>
              <span className="active-session__summary-value">
                {sessionStats.setCount}
              </span>
            </div>
          </div>

          <div className="active-session__summary-actions">
            <Button
              variant="primary"
              size="large"
              onClick={handleLogToDailyStats}
              className="active-session__log-btn"
            >
              Log to Daily Stats
            </Button>
            
            <Button
              variant="ghost"
              size="large"
              onClick={() => {
                setShowSummary(false);
                resetStopwatch();
                setTotalDistance(0);
                setSetCount(0);
                setSessionStats(null);
              }}
            >
              Close
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="active-session">
      {/* GPS Indicator */}
      <div className={`active-session__gps-indicator ${isGpsActive ? 'active-session__gps-indicator--active' : ''}`}>
        <div className="active-session__gps-dot"></div>
        <span className="active-session__gps-text">
          {gpsError || (isGpsActive ? 'GPS Active' : 'GPS Inactive')}
        </span>
      </div>

      {/* Stopwatch */}
      <Card className="active-session__stopwatch-card">
        <div className="active-session__stopwatch">
          <span className="active-session__time">{formatTime(elapsedTime)}</span>
        </div>
        
        <div className="active-session__stopwatch-controls">
          {!isRunning ? (
            <Button
              variant="cta"
              size="large"
              onClick={startStopwatch}
              className="active-session__start-btn"
            >
              Start
            </Button>
          ) : (
            <Button
              variant="warning"
              size="large"
              onClick={stopStopwatch}
              className="active-session__stop-btn"
            >
              Stop
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="medium"
            onClick={resetStopwatch}
            disabled={isRunning}
          >
            Reset
          </Button>
        </div>
      </Card>

      {/* Speed and Pace Cards */}
      <div className="active-session__metrics">
        <Card className="active-session__metric-card">
          <span className="active-session__metric-label">Live Speed</span>
          <span className="active-session__metric-value">
            {currentSpeed.toFixed(1)}
            <span className="active-session__metric-unit">km/h</span>
          </span>
        </Card>

        <Card className="active-session__metric-card">
          <span className="active-session__metric-label">Pace</span>
          <span className="active-session__metric-value">
            {formatPace(currentPace)}
            <span className="active-session__metric-unit">min/km</span>
          </span>
        </Card>
      </div>

      {/* Distance Card */}
      <Card className="active-session__distance-card">
        <span className="active-session__distance-label">Distance</span>
        <span className="active-session__distance-value">
          {totalDistance.toFixed(2)} km
        </span>
      </Card>

      {/* Rest Timer and Set Counter */}
      <div className="active-session__controls">
        <Card className="active-session__rest-card">
          <span className="active-session__rest-label">Rest Timer</span>
          
          {isResting ? (
            <div className="active-session__rest-timer">
              <span className="active-session__rest-time">{restTime}s</span>
              <Button
                variant="danger"
                size="small"
                onClick={cancelRestTimer}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="primary"
              size="medium"
              onClick={startRestTimer}
            >
              Start Rest (60s)
            </Button>
          )}
        </Card>

        <Card className="active-session__set-card">
          <span className="active-session__set-label">Sets</span>
          <div className="active-session__set-counter">
            <span className="active-session__set-count">{setCount}</span>
            <Button
              variant="success"
              size="medium"
              onClick={incrementSet}
            >
              +1 Set
            </Button>
          </div>
        </Card>
      </div>

      {/* Finish Workout Button */}
      <Button
        variant="danger"
        size="large"
        onClick={finishWorkout}
        className="active-session__finish-btn"
        disabled={elapsedTime === 0}
      >
        Finish Workout
      </Button>
    </div>
  );
};

export default ActiveSession;
