import React, { useEffect, useRef, useState } from 'react';
import { useSound } from '../hooks/useSound';

interface BallItem {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  emoji: string;
  isWinner: boolean;
}

interface BowlAnimationProps {
  activities: string[];
  winnerIndex: number;
  onAnimationFinished: () => void;
}

// Color palette for lottery balls
const BALL_COLORS = ['#ec4899', '#8b5cf6', '#3b82f6', '#06b6d4', '#f43f5e', '#eab308', '#10b981'];

// Helper to extract emoji or fallback
const extractEmoji = (text: string): string => {
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}]/u;
  const match = text.match(emojiRegex);
  return match ? match[0] : '🔮';
};

// Darken hex color helper for 3D gradient shading
const darkenColor = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent * 100);
  const R = (num >> 16) - amt;
  const G = ((num >> 8) & 0x00ff) - amt;
  const B = (num & 0x0000ff) - amt;
  return (
    '#' +
    (
      0x1000000 +
      (R < 0 ? 0 : R) * 0x10000 +
      (G < 0 ? 0 : G) * 0x100 +
      (B < 0 ? 0 : B)
    )
      .toString(16)
      .slice(1)
  );
};

// Standard Canvas rounded rect helper for maximum browser compatibility
const drawRoundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

export const BowlAnimation: React.FC<BowlAnimationProps> = ({
  activities,
  winnerIndex,
  onAnimationFinished,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playTick, playHit, playWhoosh } = useSound();

  const [phase, setPhase] = useState<'dropping' | 'mixing' | 'picking' | 'done'>('dropping');
  const phaseRef = useRef(phase);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 500;
    const height = 400;
    canvas.width = width;
    canvas.height = height;

    const bowlX = width / 2;
    const bowlY = height - 130;
    const bowlRadius = 135;
    const ballRadius = 18;

    // Distribute balls sequentially at start
    const balls: BallItem[] = activities.map((activity, idx) => ({
      text: activity,
      x: bowlX + (Math.random() - 0.5) * 50,
      y: -40 - idx * 45,
      vx: (Math.random() - 0.5) * 2,
      vy: 1.5,
      radius: ballRadius,
      color: BALL_COLORS[idx % BALL_COLORS.length],
      emoji: extractEmoji(activity),
      isWinner: idx === winnerIndex,
    }));

    let animationFrameId: number;
    let bowlOffset = { x: 0, y: 0 };
    let mixingTimer = 0;
    let selectedBall: BallItem | null = null;
    let unrollScale = 0;

    const gravity = 0.28;
    const bounceFriction = 0.65;
    const airResistance = 0.992;

    const updatePhysics = () => {
      // 1. Solve gravity and wall constraints
      balls.forEach((b) => {
        b.vy += gravity;
        b.vx *= airResistance;
        b.vy *= airResistance;

        b.x += b.vx;
        b.y += b.vy;

        // Circular boundary constraint (bowl wall keeps balls strictly inside)
        const dx = b.x - bowlX;
        const dy = b.y - bowlY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = bowlRadius - b.radius - 6;

        if (dist > maxDist) {
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);

          // Push back inside
          b.x = bowlX + nx * maxDist;
          b.y = bowlY + ny * maxDist;

          // Reflect velocity vector
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * bounceFriction;
          b.vy = (b.vy - 2 * dot * ny) * bounceFriction;

          // Play roll sound
          if (Math.abs(b.vy) > 1.2 && Math.random() < 0.22) {
            playTick();
          }
        }
      });

      // 2. Solve Ball-on-Ball collisions
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const b1 = balls[i];
          const b2 = balls[j];

          const dx = b2.x - b1.x;
          const dy = b2.y - b1.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = b1.radius + b2.radius;

          if (dist < minDist) {
            const overlap = minDist - dist;
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);

            // Separate overlapping balls
            b1.x -= nx * overlap * 0.5;
            b1.y -= ny * overlap * 0.5;
            b2.x += nx * overlap * 0.5;
            b2.y += ny * overlap * 0.5;

            // Compute relative velocity
            const rvx = b2.vx - b1.vx;
            const rvy = b2.vy - b1.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              const impulse = -((1 + bounceFriction) * velAlongNormal) / 2;
              b1.vx -= nx * impulse;
              b1.vy -= ny * impulse;
              b2.vx += nx * impulse;
              b2.vy += ny * impulse;

              if (Math.random() < 0.15) {
                playTick();
              }
            }
          }
        }
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const currentPhase = phaseRef.current;

      // Handle mixing shake offsets
      if (currentPhase === 'mixing') {
        bowlOffset.x = (Math.random() - 0.5) * 8;
        bowlOffset.y = (Math.random() - 0.5) * 8;

        // Apply impulse mixing forces
        balls.forEach((b) => {
          if (Math.random() < 0.08) {
            b.vy = -Math.random() * 5 - 3.5;
            b.vx += (Math.random() - 0.5) * 4;
            if (Math.random() < 0.15) {
              playHit();
            }
          }
        });
      } else {
        bowlOffset.x = 0;
        bowlOffset.y = 0;
      }

      // 1. Draw Bowl Back Glow
      const bx = bowlX + bowlOffset.x;
      const by = bowlY + bowlOffset.y;
      const radialGrad = ctx.createRadialGradient(bx, by, 10, bx, by, bowlRadius);
      radialGrad.addColorStop(0, 'rgba(139, 92, 246, 0.12)');
      radialGrad.addColorStop(1, 'rgba(15, 10, 35, 0)');
      ctx.fillStyle = radialGrad;
      ctx.beginPath();
      ctx.arc(bx, by, bowlRadius, 0, Math.PI * 2);
      ctx.fill();

      // 2. Draw Balls inside the bowl (except winner when picked)
      balls.forEach((b) => {
        if (currentPhase === 'picking' && b.isWinner) return;

        ctx.save();
        ctx.translate(b.x, b.y);

        // Spherical 3D gradient look
        const sphereGrad = ctx.createRadialGradient(-b.radius / 3.5, -b.radius / 3.5, 1.5, 0, 0, b.radius);
        sphereGrad.addColorStop(0, '#ffffff'); // Shine reflection spot
        sphereGrad.addColorStop(0.2, b.color);
        sphereGrad.addColorStop(1, darkenColor(b.color, 0.45));

        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();

        // Overlay highlight stroke
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw emoji
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.emoji, 0, 0.5);

        ctx.restore();
      });

      // 3. Draw Bowl Glass Front Sheen & Outlines
      ctx.save();
      ctx.translate(bowlOffset.x, bowlOffset.y);

      // Glass bowl outline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bowlX, bowlY, bowlRadius, 0, Math.PI);
      ctx.stroke();

      // Inner glass reflection sheen
      const glassGrad = ctx.createLinearGradient(
        bowlX - bowlRadius,
        bowlY,
        bowlX + bowlRadius,
        bowlY + bowlRadius
      );
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.01)');
      glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.arc(bowlX, bowlY, bowlRadius, 0, Math.PI);
      ctx.fill();

      // Flat top rim
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 2;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.ellipse(bowlX, bowlY, bowlRadius, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();

      ctx.restore();

      // 4. Handle Winner Selection Animation (Ball floats out, morphs to banner)
      if (currentPhase === 'picking' && selectedBall) {
        if (selectedBall.y > 150) {
          selectedBall.y -= 2.2;
          selectedBall.x += (width / 2 - selectedBall.x) * 0.05;
        } else {
          selectedBall.x = width / 2;
          selectedBall.y = 150;
          if (unrollScale < 1) {
            unrollScale += 0.025;
          } else {
            setTimeout(() => {
              setPhase('done');
            }, 1000);
          }
        }

        ctx.save();
        ctx.translate(selectedBall.x, selectedBall.y);

        // Morph dimensions from circle to wide banner card
        const currentRadius = selectedBall.radius;
        const targetWidth = 230;
        const targetHeight = 60;

        const w = currentRadius * 2 + (targetWidth - currentRadius * 2) * unrollScale;
        const h = currentRadius * 2 + (targetHeight - currentRadius * 2) * unrollScale;
        const borderRadius = currentRadius + (16 - currentRadius) * unrollScale;

        // Shadow neon glow
        ctx.shadowColor = 'rgba(139, 92, 246, 0.35)';
        ctx.shadowBlur = 10 + unrollScale * 15;

        // Draw card chassis
        ctx.fillStyle = selectedBall.color;
        drawRoundRect(ctx, -w / 2, -h / 2, w, h, borderRadius);
        ctx.fill();

        // Shimmer gradient overlay
        const shimmerGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
        shimmerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
        shimmerGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
        shimmerGrad.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
        ctx.fillStyle = shimmerGrad;
        drawRoundRect(ctx, -w / 2, -h / 2, w, h, borderRadius);
        ctx.fill();

        if (unrollScale < 0.75) {
          // Draw emoji in transitional circle stage
          ctx.fillStyle = '#ffffff';
          ctx.font = `${16 + 10 * unrollScale}px serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(selectedBall.emoji, 0, 0.5);
        } else {
          // Draw final activity text banner
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px Outfit';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(selectedBall.text, 0, 0.5);
        }

        ctx.restore();
      }

      // Physics loop
      if (currentPhase === 'dropping' || currentPhase === 'mixing') {
        updatePhysics();
      }

      // Check transitions
      if (currentPhase === 'dropping') {
        const allDropped = balls.every((b) => b.y > bowlY - 60);
        if (allDropped) {
          setTimeout(() => {
            setPhase('mixing');
            playWhoosh();
          }, 1000);
        }
      }

      if (currentPhase === 'mixing') {
        mixingTimer += 1;
        if (mixingTimer > 300) {
          selectedBall = balls[winnerIndex];
          setPhase('picking');
          playWhoosh();
        }
      }

      if (currentPhase !== 'done') {
        animationFrameId = requestAnimationFrame(render);
      } else {
        onAnimationFinished();
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [activities, winnerIndex, onAnimationFinished]);

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div className="relative w-full max-w-[500px] h-[400px] rounded-3xl bg-slate-950/20 border border-white/5 shadow-inner overflow-hidden">
        {/* Progress labels */}
        <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/80 border border-white/10 text-slate-300">
          <span>
            {phase === 'dropping' && 'Preparing lottery balls...'}
            {phase === 'mixing' && 'Mixing lottery balls... 🌪️'}
            {phase === 'picking' && 'Selecting winner... 🔮'}
            {phase === 'done' && 'Revealing choice! 🎉'}
          </span>
        </div>

        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
};
