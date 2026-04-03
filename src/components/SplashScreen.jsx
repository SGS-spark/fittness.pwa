import React, { useEffect, useRef, useState, useCallback } from 'react';
import './SplashScreen.css';

/**
 * SplashScreen Component
 * Clean centered splash with app icon, name, and tagline
 */
const SplashScreen = ({ onComplete, duration = 2500 }) => {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const [phase, setPhase] = useState('enter');

  // Ember particle creation
  const createEmbers = useCallback((w, h) => {
    const embers = [];
    const count = 50;
    for (let i = 0; i < count; i++) {
      embers.push({
        x: Math.random() * w,
        y: h + Math.random() * h * 0.3,
        vx: (Math.random() - 0.5) * 0.2,
        vy: -(Math.random() * 1 + 0.3),
        life: Math.random(),
        maxLife: 0.5 + Math.random() * 0.5,
        size: Math.random() * 2 + 0.5,
        decay: 0.001 + Math.random() * 0.003,
        brightness: 0.4 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return embers;
  }, []);

  // Render ember backdrop
  const renderBackdrop = useCallback((ctx, w, h, time, embers) => {
    ctx.clearRect(0, 0, w, h);
    const t = time * 0.001;

    // Subtle gradient background
    const bgGrad = ctx.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, w * 0.6);
    bgGrad.addColorStop(0, 'rgba(255, 80, 0, 0.05)');
    bgGrad.addColorStop(1, 'rgba(255, 20, 0, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Render embers
    embers.forEach(ember => {
      ember.x += ember.vx;
      ember.y += ember.vy;
      ember.life -= ember.decay;

      if (ember.life <= 0) {
        ember.x = Math.random() * w;
        ember.y = h + Math.random() * 20;
        ember.life = ember.maxLife;
        ember.vx = (Math.random() - 0.5) * 0.2;
        ember.vy = -(Math.random() * 1 + 0.3);
      }

      const alpha = ember.life * ember.brightness * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.size * ember.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(255, ${Math.floor(100 + ember.life * 100)}, 0)`;
      ctx.fill();
      ctx.restore();
    });

    // Vignette
    const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.8);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }, []);

  // Canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.scale(dpr, dpr);
    };

    resize();

    const w = window.innerWidth;
    const h = window.innerHeight;
    let embers = createEmbers(w, h);

    const animate = (time) => {
      renderBackdrop(ctx, w, h, time, embers);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    // Phase transitions
    const showTimer = setTimeout(() => setPhase('exit'), duration - 600);
    const exitTimer = setTimeout(() => {
      if (onComplete) onComplete();
    }, duration);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      clearTimeout(showTimer);
      clearTimeout(exitTimer);
    };
  }, [createEmbers, renderBackdrop, duration, onComplete]);

  return (
    <div className={`splash-screen splash-screen--${phase}`}>
      <canvas ref={canvasRef} className="splash-screen__canvas" />

      <div className="splash-screen__content">
        <div className="splash-screen__icon">
          🔥
        </div>

        <h1 className="splash-screen__title">
          Fitness Dashboard
        </h1>

        <p className="splash-screen__tagline">
          Designed by Swami
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
