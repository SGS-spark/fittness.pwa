import React, { useMemo, useRef, useEffect, useCallback } from 'react';
import './FireGlassWidget.css';

/**
 * FireGlassWidget Component
 * Displays current streak with enhanced realistic fire effects
 */
const FireGlassWidget = ({ dailyStats = [] }) => {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  // Calculate current streak (consecutive days with logged activity)
  const currentStreak = useMemo(() => {
    if (!dailyStats || dailyStats.length === 0) return 0;

    const sortedStats = [...dailyStats].sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    );

    const today = new Date().toISOString().split('T')[0];
    const todayStats = sortedStats.find(stat => stat.date === today);

    if (!todayStats) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      const yesterdayStats = sortedStats.find(stat => stat.date === yesterdayStr);
      if (!yesterdayStats) return 0;
    }

    let streak = 0;
    let currentDate = new Date();

    if (!todayStats) {
      currentDate.setDate(currentDate.getDate() - 1);
    }

    for (let i = 0; i < 365; i++) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const hasActivity = sortedStats.some(stat => stat.date === dateStr);
      if (hasActivity) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }, [dailyStats]);

  // Fire particle system
  const createParticles = useCallback((width, height) => {
    const particles = [];
    const count = 60;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: width / 2 + (Math.random() - 0.5) * width * 0.5,
        y: height * 0.9 + Math.random() * height * 0.1,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -(Math.random() * 2.5 + 1),
        life: Math.random(),
        maxLife: 0.6 + Math.random() * 0.4,
        size: Math.random() * 3 + 1,
        decay: 0.003 + Math.random() * 0.008,
        flickerOffset: Math.random() * Math.PI * 2,
      });
    }
    return particles;
  }, []);

  // Ember particles rising from base
  const createEmbers = useCallback((width, height) => {
    const embers = [];
    const count = 25;
    for (let i = 0; i < count; i++) {
      embers.push({
        x: width / 2 + (Math.random() - 0.5) * width * 0.6,
        y: height * 0.85 + Math.random() * height * 0.15,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -(Math.random() * 1.5 + 0.5),
        life: Math.random(),
        size: Math.random() * 2 + 0.5,
        decay: 0.002 + Math.random() * 0.005,
        brightness: 0.5 + Math.random() * 0.5,
        wobbleSpeed: 1 + Math.random() * 3,
        wobbleAmount: 0.3 + Math.random() * 0.7,
      });
    }
    return embers;
  }, []);

  // Noise function for fire turbulence
  const noise = useCallback((x, y, t) => {
    const s1 = Math.sin(x * 0.8 + t * 2.0) * Math.cos(y * 0.6 + t * 1.5);
    const s2 = Math.sin(x * 1.5 - t * 1.8) * Math.cos(y * 1.2 + t * 2.3);
    const s3 = Math.sin(x * 0.3 + t * 0.7) * Math.sin(y * 0.9 - t * 1.1);
    return (s1 + s2 * 0.5 + s3 * 0.3) / 1.8;
  }, []);

  // Main fire rendering loop
  const renderFire = useCallback((ctx, width, height, time, particles, embers) => {
    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const baseY = height * 0.92;
    const flameWidth = width * 0.55;
    const flameHeight = height * 0.75;
    const t = time * 0.001;

    // Heat distortion shimmer around edges
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const distortY = baseY - flameHeight * (0.3 + i * 0.2);
      const distortAmp = 3 + Math.sin(t * 2 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(centerX - flameWidth * 0.6, distortY);
      for (let x = -flameWidth * 0.6; x <= flameWidth * 0.6; x += 4) {
        const nx = x / flameWidth;
        const distort = noise(nx * 4, distortY * 0.01, t + i * 0.5) * distortAmp;
        ctx.lineTo(centerX + x, distortY + distort);
      }
      ctx.strokeStyle = `rgba(255, 140, 0, ${0.06 - i * 0.015})`;
      ctx.lineWidth = 8;
      ctx.filter = 'blur(3px)';
      ctx.stroke();
    }
    ctx.restore();

    // Outer flame glow (deep red/orange)
    ctx.save();
    ctx.filter = 'blur(20px)';
    const outerGrad = ctx.createRadialGradient(
      centerX, baseY, 0,
      centerX, baseY - flameHeight * 0.3, flameWidth * 0.8
    );
    outerGrad.addColorStop(0, 'rgba(255, 60, 0, 0.5)');
    outerGrad.addColorStop(0.3, 'rgba(255, 90, 0, 0.35)');
    outerGrad.addColorStop(0.6, 'rgba(255, 60, 0, 0.15)');
    outerGrad.addColorStop(1, 'rgba(255, 60, 0, 0)');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.ellipse(centerX, baseY - flameHeight * 0.25, flameWidth * 0.7, flameHeight * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw multiple flame tongues
    const flameTongues = 7;
    for (let f = 0; f < flameTongues; f++) {
      const offset = (f - flameTongues / 2) / flameTongues;
      const flameCenterX = centerX + offset * flameWidth * 0.35;
      const phaseShift = f * 1.3;
      const heightVariation = 0.6 + Math.sin(t * 3 + phaseShift) * 0.15 + Math.sin(t * 7.3 + phaseShift * 2) * 0.08;
      const currentFlameHeight = flameHeight * heightVariation;
      const currentFlameWidth = flameWidth * (0.12 + Math.sin(t * 4 + phaseShift) * 0.03);

      // Flame body gradient
      const flameGrad = ctx.createLinearGradient(
        flameCenterX, baseY,
        flameCenterX, baseY - currentFlameHeight
      );
      flameGrad.addColorStop(0, 'rgba(255, 80, 0, 0.9)');
      flameGrad.addColorStop(0.15, 'rgba(255, 130, 0, 0.85)');
      flameGrad.addColorStop(0.35, 'rgba(255, 180, 20, 0.8)');
      flameGrad.addColorStop(0.55, 'rgba(255, 220, 60, 0.7)');
      flameGrad.addColorStop(0.75, 'rgba(255, 240, 120, 0.5)');
      flameGrad.addColorStop(0.9, 'rgba(255, 255, 200, 0.3)');
      flameGrad.addColorStop(1, 'rgba(255, 255, 240, 0)');

      ctx.save();
      ctx.filter = 'blur(2px)';
      ctx.beginPath();
      ctx.moveTo(flameCenterX - currentFlameWidth, baseY);

      // Left edge with noise
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const progress = i / steps;
        const y = baseY - currentFlameHeight * progress;
        const widthAtHeight = currentFlameWidth * (1 - progress * 0.85);
        const turbulence = noise(progress * 3 + f, y * 0.02, t + phaseShift) * currentFlameWidth * 0.4 * progress;
        const wobble = Math.sin(t * 5 + progress * 8 + phaseShift) * 4 * progress;
        ctx.lineTo(flameCenterX - widthAtHeight + turbulence + wobble, y);
      }

      // Tip
      const tipX = flameCenterX + noise(0, t * 2, phaseShift) * 8;
      const tipY = baseY - currentFlameHeight;
      ctx.lineTo(tipX, tipY);

      // Right edge with noise
      for (let i = steps; i >= 0; i--) {
        const progress = i / steps;
        const y = baseY - currentFlameHeight * progress;
        const widthAtHeight = currentFlameWidth * (1 - progress * 0.85);
        const turbulence = noise(progress * 3 + f + 10, y * 0.02, t + phaseShift + 5) * currentFlameWidth * 0.4 * progress;
        const wobble = Math.sin(t * 6 + progress * 7 + phaseShift + 1) * 4 * progress;
        ctx.lineTo(flameCenterX + widthAtHeight + turbulence + wobble, y);
      }

      ctx.closePath();
      ctx.fillStyle = flameGrad;
      ctx.fill();
      ctx.restore();
    }

    // Bright core flames (white-yellow center)
    const coreCount = 4;
    for (let f = 0; f < coreCount; f++) {
      const offset = (f - coreCount / 2) / coreCount;
      const coreX = centerX + offset * flameWidth * 0.15;
      const phaseShift = f * 2.1 + 0.5;
      const coreHeight = flameHeight * (0.3 + Math.sin(t * 5 + phaseShift) * 0.1 + Math.sin(t * 9 + phaseShift) * 0.05);
      const coreWidth = flameWidth * (0.04 + Math.sin(t * 6 + phaseShift) * 0.015);

      const coreGrad = ctx.createLinearGradient(coreX, baseY, coreX, baseY - coreHeight);
      coreGrad.addColorStop(0, 'rgba(255, 255, 220, 0.95)');
      coreGrad.addColorStop(0.2, 'rgba(255, 250, 180, 0.9)');
      coreGrad.addColorStop(0.5, 'rgba(255, 240, 100, 0.7)');
      coreGrad.addColorStop(0.8, 'rgba(255, 220, 60, 0.4)');
      coreGrad.addColorStop(1, 'rgba(255, 200, 40, 0)');

      ctx.save();
      ctx.filter = 'blur(1px)';
      ctx.beginPath();
      ctx.moveTo(coreX - coreWidth, baseY);

      const steps = 12;
      for (let i = 0; i <= steps; i++) {
        const progress = i / steps;
        const y = baseY - coreHeight * progress;
        const w = coreWidth * (1 - progress * 0.9);
        const turb = noise(progress * 4, y * 0.03, t * 1.5 + phaseShift) * coreWidth * 0.5 * progress;
        ctx.lineTo(coreX - w + turb, y);
      }

      const tipX = coreX + Math.sin(t * 8 + phaseShift) * 3;
      ctx.lineTo(tipX, baseY - coreHeight);

      for (let i = steps; i >= 0; i--) {
        const progress = i / steps;
        const y = baseY - coreHeight * progress;
        const w = coreWidth * (1 - progress * 0.9);
        const turb = noise(progress * 4 + 5, y * 0.03, t * 1.5 + phaseShift + 3) * coreWidth * 0.5 * progress;
        ctx.lineTo(coreX + w + turb, y);
      }

      ctx.closePath();
      ctx.fillStyle = coreGrad;
      ctx.fill();
      ctx.restore();
    }

    // Render ember particles
    embers.forEach(ember => {
      ember.x += ember.vx + Math.sin(t * ember.wobbleSpeed + ember.flickerOffset || 0) * ember.wobbleAmount;
      ember.y += ember.vy;
      ember.life -= ember.decay;

      if (ember.life <= 0) {
        ember.x = centerX + (Math.random() - 0.5) * width * 0.4;
        ember.y = baseY - Math.random() * 10;
        ember.life = 1;
        ember.vx = (Math.random() - 0.5) * 0.5;
        ember.vy = -(Math.random() * 1.5 + 0.5);
      }

      const alpha = ember.life * ember.brightness;
      const emberR = 255;
      const emberG = Math.floor(120 + ember.life * 135);
      const emberB = Math.floor(ember.life * 50);

      ctx.save();
      ctx.globalAlpha = alpha * 0.8;
      ctx.filter = 'blur(1px)';
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.size * ember.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${emberR}, ${emberG}, ${emberB})`;
      ctx.fill();

      // Ember glow
      ctx.filter = 'blur(4px)';
      ctx.globalAlpha = alpha * 0.3;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.size * ember.life * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Render fire particles (larger, more visible)
    particles.forEach(p => {
      p.x += p.vx + noise(p.x * 0.01, p.y * 0.01, t + p.flickerOffset) * 1.5;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        p.x = centerX + (Math.random() - 0.5) * width * 0.3;
        p.y = baseY - Math.random() * 5;
        p.life = p.maxLife;
        p.vx = (Math.random() - 0.5) * 0.8;
        p.vy = -(Math.random() * 2.5 + 1);
      }

      const alpha = p.life / p.maxLife;
      const r = 255;
      const g = Math.floor(80 + alpha * 170);
      const b = Math.floor(alpha * 30);

      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.filter = 'blur(0.5px)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fill();
      ctx.restore();
    });

    // Base glow reflection
    ctx.save();
    const baseGlow = ctx.createRadialGradient(centerX, baseY, 0, centerX, baseY, flameWidth * 0.6);
    baseGlow.addColorStop(0, 'rgba(255, 100, 0, 0.25)');
    baseGlow.addColorStop(0.5, 'rgba(255, 60, 0, 0.1)');
    baseGlow.addColorStop(1, 'rgba(255, 30, 0, 0)');
    ctx.fillStyle = baseGlow;
    ctx.fillRect(0, baseY - 20, width, height - baseY + 20);
    ctx.restore();
  }, [noise]);

  // Canvas animation setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    let particles = createParticles(w, h);
    let embers = createEmbers(w, h);

    const animate = (time) => {
      renderFire(ctx, w, h, time, particles, embers);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [createParticles, createEmbers, renderFire]);

  return (
    <div className="fire-glass-widget">
      <canvas ref={canvasRef} className="fire-glass-widget__canvas" />

      <div className="fire-glass-widget__content">
        <div className="fire-glass-widget__streak">
          <span className="fire-glass-widget__number">{currentStreak}</span>
          <span className="fire-glass-widget__label">
            {currentStreak === 1 ? 'Day' : 'Days'} Streak
          </span>
        </div>
      </div>

      <div className="fire-glass-widget__glow" />
    </div>
  );
};

export default FireGlassWidget;
