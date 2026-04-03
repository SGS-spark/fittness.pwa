import React from 'react';
import { Card } from './index';
import './Trends.css';

/**
 * Trends Component
 * Displays workout completion analytics and health trends
 */
const Trends = ({ dailyStats, workoutHistory }) => {
  // Calculate workout completion data for last 7 days
  const getWorkoutCompletionData = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Find workout history for this date
      const dayHistory = workoutHistory?.find(h => h.date === dateStr);
      
      // Calculate completion percentage
      let completion = 0;
      if (dayHistory) {
        const total = dayHistory.totalExercises || 0;
        const completed = dayHistory.completedExercises || 0;
        completion = total > 0 ? Math.round((completed / total) * 100) : 0;
      }
      
      days.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        completion
      });
    }
    
    return days;
  };

  // Get weight tracking data for last 30 days
  const getWeightData = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Find daily stats for this date
      const dayStats = dailyStats?.find(s => s.date === dateStr);
      
      days.push({
        date: dateStr,
        day: date.getDate().toString(),
        weight: dayStats?.bodyWeight || null
      });
    }
    
    return days;
  };

  // Calculate monthly averages
  const getMonthlyAverages = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    const monthStats = dailyStats?.filter(s => {
      const statDate = new Date(s.date);
      return statDate.getMonth() === currentMonth && statDate.getFullYear() === currentYear;
    }) || [];
    
    if (monthStats.length === 0) {
      return { avgSteps: 0, avgCalories: 0 };
    }
    
    const totalSteps = monthStats.reduce((sum, s) => sum + (s.steps || 0), 0);
    const totalCalories = monthStats.reduce((sum, s) => sum + (s.caloriesBurned || 0), 0);
    
    return {
      avgSteps: Math.round(totalSteps / monthStats.length),
      avgCalories: Math.round(totalCalories / monthStats.length)
    };
  };

  const workoutData = getWorkoutCompletionData();
  const weightData = getWeightData();
  const monthlyAverages = getMonthlyAverages();

  // Generate bar chart SVG
  const renderBarChart = () => {
    const maxCompletion = Math.max(...workoutData.map(d => d.completion), 100);
    const barWidth = 30;
    const gap = 10;
    const chartHeight = 150;
    const chartWidth = workoutData.length * (barWidth + gap);

    return (
      <div className="chart-container">
        <h3 className="chart-title">Workout Completion %</h3>
        <svg className="chart-svg" viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`}>
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((value, i) => {
            const y = chartHeight - (value / maxCompletion) * chartHeight;
            return (
              <g key={i}>
                <line
                  x1="0"
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  className="chart-grid-line"
                />
                <text
                  x="-5"
                  y={y + 4}
                  className="chart-axis-label"
                  textAnchor="end"
                >
                  {value}%
                </text>
              </g>
            );
          })}
          
          {/* Bars */}
          {workoutData.map((day, i) => {
            const barHeight = (day.completion / maxCompletion) * chartHeight;
            const x = i * (barWidth + gap);
            const y = chartHeight - barHeight;
            
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  className="chart-bar"
                />
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 20}
                  className="chart-axis-label"
                  textAnchor="middle"
                >
                  {day.day}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="chart-legend">
          <div className="chart-legend-item">
            <div className="chart-legend-color chart-legend-color--bar"></div>
            <span>Completion %</span>
          </div>
        </div>
      </div>
    );
  };

  // Generate line chart SVG
  const renderLineChart = () => {
    const validData = weightData.filter(d => d.weight !== null);
    if (validData.length < 2) {
      return (
        <div className="chart-container">
          <h3 className="chart-title">Weight Tracking</h3>
          <p style={{ color: 'rgba(240, 240, 240, 0.6)', textAlign: 'center', padding: '40px' }}>
            Not enough data to display chart
          </p>
        </div>
      );
    }

    const weights = validData.map(d => d.weight);
    const minWeight = Math.min(...weights);
    const maxWeight = Math.max(...weights);
    const range = maxWeight - minWeight || 1;
    
    const chartHeight = 150;
    const chartWidth = 300;
    const padding = 30;
    
    // Generate smooth curve path
    const points = validData.map((d, i) => {
      const x = padding + (i / (validData.length - 1)) * (chartWidth - 2 * padding);
      const y = chartHeight - padding - ((d.weight - minWeight) / range) * (chartHeight - 2 * padding);
      return { x, y };
    });
    
    // Create smooth curve using bezier curves
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const next = points[i + 1] || curr;
      
      const cp1x = prev.x + (curr.x - prev.x) / 3;
      const cp1y = prev.y;
      const cp2x = curr.x - (next.x - prev.x) / 3;
      const cp2y = curr.y;
      
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
    }

    return (
      <div className="chart-container">
        <h3 className="chart-title">Weight Tracking</h3>
        <svg className="chart-svg" viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map((i) => {
            const y = padding + (i / 4) * (chartHeight - 2 * padding);
            const weight = maxWeight - (i / 4) * range;
            return (
              <g key={i}>
                <line
                  x1={padding}
                  y1={y}
                  x2={chartWidth - padding}
                  y2={y}
                  className="chart-grid-line"
                />
                <text
                  x={padding - 5}
                  y={y + 4}
                  className="chart-axis-label"
                  textAnchor="end"
                >
                  {weight.toFixed(1)}
                </text>
              </g>
            );
          })}
          
          {/* Line */}
          <path d={path} className="chart-line" />
          
          {/* Points */}
          {points.map((point, i) => (
            <circle
              key={i}
              cx={point.x}
              cy={point.y}
              r="4"
              className="chart-point"
            />
          ))}
        </svg>
        <div className="chart-legend">
          <div className="chart-legend-item">
            <div className="chart-legend-color chart-legend-color--line"></div>
            <span>Weight (kg)</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card title="Trends & Analytics" subtitle="Your fitness insights">
      <div className="trends-grid">
        {renderBarChart()}
        {renderLineChart()}
        
        {/* Monthly Averages */}
        <div className="chart-container">
          <h3 className="chart-title">Monthly Averages</h3>
          <div className="averages-grid">
            <div className="average-item">
              <span className="average-value">{monthlyAverages.avgSteps.toLocaleString()}</span>
              <span className="average-label">Avg Steps/Day</span>
            </div>
            <div className="average-item">
              <span className="average-value">{monthlyAverages.avgCalories.toLocaleString()}</span>
              <span className="average-label">Avg Calories/Day</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default Trends;
