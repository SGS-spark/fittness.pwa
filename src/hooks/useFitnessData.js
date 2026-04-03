import { useState, useEffect, useCallback } from 'react';
import { initDB, getAllDailyStats, getSetting, saveSetting } from '../services/storageService';
import { calculateDistance } from '../models/DailyStats';

/**
 * Custom Hook for Managing Fitness Data
 * Handles data loading, settings, and calculations
 */
export const useFitnessData = () => {
  const [dailyStats, setDailyStats] = useState([]);
  const [strideLength, setStrideLength] = useState(0.75);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize database and load data
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Initialize IndexedDB
      await initDB();

      // Load all daily stats
      const stats = await getAllDailyStats();
      setDailyStats(stats);

      // Load stride length setting
      const savedStrideLength = await getSetting('strideLength', 0.75);
      setStrideLength(savedStrideLength);
    } catch (err) {
      setError('Failed to load data. Please refresh the page.');
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Update stride length
  const updateStrideLength = useCallback(async (newStrideLength) => {
    try {
      await saveSetting('strideLength', newStrideLength);
      setStrideLength(newStrideLength);
    } catch (err) {
      console.error('Error updating stride length:', err);
      throw err;
    }
  }, []);

  // Refresh daily stats
  const refreshStats = useCallback(async () => {
    try {
      const stats = await getAllDailyStats();
      setDailyStats(stats);
    } catch (err) {
      console.error('Error refreshing stats:', err);
      throw err;
    }
  }, []);

  // Calculate distance for a given number of steps
  const calculateDistanceForSteps = useCallback((steps) => {
    return calculateDistance(steps, strideLength);
  }, [strideLength]);

  // Get today's stats
  const getTodayStats = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    return dailyStats.find((stat) => stat.date === today) || null;
  }, [dailyStats]);

  // Get stats for a specific date
  const getStatsByDate = useCallback((date) => {
    return dailyStats.find((stat) => stat.date === date) || null;
  }, [dailyStats]);

  // Calculate total stats
  const getTotalStats = useCallback(() => {
    return dailyStats.reduce(
      (totals, stat) => ({
        totalSteps: totals.totalSteps + (stat.steps || 0),
        totalCalories: totals.totalCalories + (stat.caloriesBurned || 0),
        totalDistance: totals.totalDistance + (stat.distanceWalked || 0),
        totalDays: totals.totalDays + 1,
      }),
      { totalSteps: 0, totalCalories: 0, totalDistance: 0, totalDays: 0 }
    );
  }, [dailyStats]);

  // Get average stats
  const getAverageStats = useCallback(() => {
    const totals = getTotalStats();
    if (totals.totalDays === 0) {
      return { avgSteps: 0, avgCalories: 0, avgDistance: 0 };
    }
    return {
      avgSteps: Math.round(totals.totalSteps / totals.totalDays),
      avgCalories: Math.round(totals.totalCalories / totals.totalDays),
      avgDistance: Math.round((totals.totalDistance / totals.totalDays) * 100) / 100,
    };
  }, [getTotalStats]);

  return {
    dailyStats,
    strideLength,
    isLoading,
    error,
    loadData,
    updateStrideLength,
    refreshStats,
    calculateDistanceForSteps,
    getTodayStats,
    getStatsByDate,
    getTotalStats,
    getAverageStats,
  };
};

export default useFitnessData;
