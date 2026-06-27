import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';

interface WheelProps {
  activities: string[];
  winnerIndex: number;
  isSpinning: boolean;
  onSpinFinished: () => void;
}

export const Wheel: React.FC<WheelProps> = ({
  activities,
  winnerIndex,
  isSpinning,
  onSpinFinished,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { animationsEnabled } = useGame();
  const { playTick } = useSound();

  const rotationObj = useRef({ rotation: 0 });
  const prevTickSlice = useRef<number>(-1);

  // Wheel colors
  const colors = ['#ec4899', '#8b5cf6', '#3b82f6', '#0f172a', '#f59e0b', '#10b981', '#f43f5e'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fixed rendering size (responsive scale with CSS)
    const size = 500;
    canvas.width = size;
    canvas.height = size;
    const center = size / 2;
    const radius = size / 2 - 20;

    const anglePerSlice = (2 * Math.PI) / activities.length;

    // Draw frame loop
    const drawWheel = (angle: number) => {
      ctx.clearRect(0, 0, size, size);

      // 1. Draw outer glowing circle
      ctx.shadowColor = 'rgba(139, 92, 246, 0.4)';
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#0f0a23';
      ctx.beginPath();
      ctx.arc(center, center, radius + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 2. Draw outer border/rim lights
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.stroke();

      // 3. Draw sections and texts
      activities.forEach((activity, idx) => {
        const startAngle = idx * anglePerSlice + angle;
        const endAngle = startAngle + anglePerSlice;

        ctx.save();

        // Slice wedge
        ctx.fillStyle = colors[idx % colors.length];
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius - 4, startAngle, endAngle);
        ctx.closePath();
        ctx.fill();

        // Wedge division lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw text
        ctx.translate(center, center);
        ctx.rotate(startAngle + anglePerSlice / 2);

        // Styling text
        const isDarkWedge = colors[idx % colors.length] === '#0f172a';
        ctx.fillStyle = isDarkWedge ? '#94a3b8' : '#ffffff';
        ctx.font = 'bold 15px Outfit';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        // Draw label text (limit size to fit inside slice)
        const displayText = activity.length > 15 ? activity.slice(0, 13) + '..' : activity;
        ctx.fillText(displayText, radius - 30, 0);

        ctx.restore();
      });

      // 4. Draw central hub/glowing glass cap
      ctx.save();
      const hubRadius = 35;
      
      // Hub glow shadow
      ctx.shadowColor = 'rgba(255, 255, 255, 0.2)';
      ctx.shadowBlur = 10;

      const hubGrad = ctx.createRadialGradient(center, center, 5, center, center, hubRadius);
      hubGrad.addColorStop(0, '#ffffff');
      hubGrad.addColorStop(0.3, 'rgba(139, 92, 246, 0.9)');
      hubGrad.addColorStop(1, '#0b071e');

      ctx.fillStyle = hubGrad;
      ctx.beginPath();
      ctx.arc(center, center, hubRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    };

    // Initial render
    drawWheel(rotationObj.current.rotation);

    // Dynamic renderer callback
    const ticker = () => {
      drawWheel(rotationObj.current.rotation);
      
      // Check boundaries to play tick sound
      // Pointer is at the top (angle: -Math.PI / 2)
      // Current selected slice under pointer is:
      const pointerAngle = -Math.PI / 2;
      const angle = rotationObj.current.rotation;
      const normalizedAngle = (pointerAngle - angle) % (2 * Math.PI);
      const positiveAngle = normalizedAngle < 0 ? normalizedAngle + 2 * Math.PI : normalizedAngle;
      const currentSlice = Math.floor(positiveAngle / anglePerSlice);

      if (currentSlice !== prevTickSlice.current) {
        prevTickSlice.current = currentSlice;
        playTick();
      }
    };

    gsap.ticker.add(ticker);

    return () => {
      gsap.ticker.remove(ticker);
    };
  }, [activities]);

  useEffect(() => {
    if (isSpinning) {
      const anglePerSlice = (2 * Math.PI) / activities.length;

      // Pointer is at the top (-Math.PI/2)
      const pointerAngle = 3 * Math.PI / 2;

      // targetStopAngle: center of winning index slice
      const targetStopAngle = pointerAngle - (winnerIndex + 0.5) * anglePerSlice;

      // Target complete rotations
      const baseSpins = animationsEnabled ? 8 : 1; // 8 spins for high-suspense 9-second timing
      const finalRotation = baseSpins * 2 * Math.PI + targetStopAngle;

      // Reset starting rotation to prevent overflow issues
      rotationObj.current.rotation = rotationObj.current.rotation % (2 * Math.PI);

      gsap.killTweensOf(rotationObj.current);

      gsap.to(rotationObj.current, {
        rotation: finalRotation,
        duration: animationsEnabled ? 9.0 : 1.2,
        ease: 'power4.out',
        onComplete: () => {
          onSpinFinished();
        },
      });
    }
  }, [isSpinning, winnerIndex, activities, animationsEnabled]);

  return (
    <div className="relative flex items-center justify-center select-none w-full max-w-[360px] h-[360px] sm:max-w-[400px] sm:h-[400px] mx-auto">
      {/* Canvas Element */}
      <canvas ref={canvasRef} className="w-full h-full block z-10" />

      {/* Glow shadow ring backdrop */}
      <div className="absolute inset-2 border-4 border-purple-500/20 rounded-full blur z-0" />

      {/* TV Game Show Pointer Arrow (Points down at the top of the wheel) */}
      <div 
        className="absolute -top-1 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none drop-shadow-[0_4px_6px_rgba(236,72,153,0.5)]"
        title="Wheel Pointer"
      >
        {/* Neon Pink Triangle pointing down */}
        <div className="w-8 h-8 bg-pink-500 border border-white/50 rounded-lg rotate-45 transform translate-y-3" />
        <div className="w-4 h-4 bg-white rounded-full z-30 shadow" />
      </div>
    </div>
  );
};
