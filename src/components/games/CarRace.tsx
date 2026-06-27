import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Avatar } from '../Avatar';
import type { GenderType } from '../Avatar';
import { useSound } from '../../hooks/useSound';
import { useGame } from '../../context/GameContext';

interface CarRaceProps {
  players: { id: number; name: string; gender: GenderType }[];
  winnerIndex: number;
  onFinished: () => void;
}

// Sports car vector color palette
const CAR_COLORS = [
  '#f43f5e', // Rose/Red
  '#06b6d4', // Cyan
  '#eab308', // Yellow
  '#10b981', // Emerald/Green
  '#a855f7', // Purple
  '#f97316', // Orange
  '#ec4899', // Pink
];

export const CarRace: React.FC<CarRaceProps> = ({
  players,
  winnerIndex,
  onFinished,
}) => {
  const { animationsEnabled } = useGame();
  const { playClick, playHit, playWhoosh } = useSound();

  const carsRef = useRef<(HTMLDivElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<'countdown' | 'racing' | 'finished'>('countdown');
  const [countdown, setCountdown] = useState<number>(3);
  const [showFinishLine, setShowFinishLine] = useState<boolean>(true);
  const [exhaustStates, setExhaustStates] = useState<boolean[]>([]);

  // Track initial state
  useEffect(() => {
    carsRef.current = carsRef.current.slice(0, players.length);
    setExhaustStates(players.map(() => false));
  }, [players]);

  useEffect(() => {
    // Start countdown
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) {
          playClick();
          return prev - 1;
        } else {
          clearInterval(interval);
          startRace();
          return 0;
        }
      });
    }, 850);

    playClick();

    return () => clearInterval(interval);
  }, []);

  const startRace = () => {
    setPhase('racing');
    playWhoosh();
    setExhaustStates(players.map(() => true));

    const activeCars = carsRef.current.filter(Boolean);
    if (activeCars.length !== players.length) return;

    if (!animationsEnabled) {
      // Reduced motion bypass
      activeCars.forEach((car, idx) => {
        if (idx === winnerIndex) {
          gsap.set(car, { left: '88%' });
        } else {
          gsap.set(car, { left: `${60 + (idx % 3) * 6}%` });
        }
      });
      setTimeout(() => {
        setPhase('finished');
        setShowFinishLine(false);
        setExhaustStates(players.map(() => false));
        playHit();
        setTimeout(onFinished, 1500);
      }, 1000);
      return;
    }

    // Set initial positions and shake engine
    activeCars.forEach((car) => {
      gsap.set(car, { left: '3%', y: 0 });
      // Minor engine idle shake
      gsap.to(car, { y: -1.5, duration: 0.08, repeat: -1, yoyo: true, ease: 'linear' });
    });

    // Animate cars along the track
    activeCars.forEach((car, idx) => {
      const isWinner = idx === winnerIndex;
      const t = gsap.timeline();

      // randomized racing timings
      const launchDuration = 2.0 + Math.random() * 0.5;
      const cruiseDuration = 2.5 + Math.random() * 0.5;
      const finishDuration = 2.0 + Math.random() * 0.5;

      t.to(car, {
        left: `${35 + Math.random() * 10}%`,
        duration: launchDuration,
        ease: 'power1.inOut'
      })
      .to(car, {
        left: isWinner ? '85%' : `${60 + Math.random() * 12}%`,
        duration: cruiseDuration,
        ease: 'none',
        onStart: () => {
          if (isWinner || Math.random() < 0.4) {
            playWhoosh();
          }
        }
      })
      .to(car, {
        left: isWinner ? '96%' : `${70 + Math.random() * 8}%`,
        duration: finishDuration,
        ease: 'power2.out',
        onComplete: () => {
          if (isWinner) {
            // Kill idle engine shakes
            activeCars.forEach(c => gsap.killTweensOf(c));
            setShowFinishLine(false);
            setExhaustStates(players.map(() => false));
            playHit();
            setPhase('finished');
            
            // Winning spin out
            gsap.to(car, { rotate: 360, scale: 1.15, duration: 0.6, ease: 'power1.out' });

            setTimeout(onFinished, 2200);
          }
        }
      });
    });
  };

  const laneHeight = Math.min(75, Math.max(50, 260 / players.length));
  const trackHeight = players.length * laneHeight + 20;

  return (
    <div className="flex flex-col items-center justify-between w-full p-4">
      {/* Label Title */}
      <div className="text-center mb-5">
        <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
          MINI-GAME: NEON HIGHWAY CAR RACE
        </span>
      </div>

      {/* Track Container */}
      <div
        ref={trackRef}
        style={{ height: `${trackHeight}px` }}
        className="relative w-full bg-slate-950 border border-white/10 rounded-3xl overflow-hidden shadow-inner flex flex-col justify-around py-3 transition-all duration-300"
      >
        {/* Road Lanes lines */}
        {players.map((_, idx) => (
          idx < players.length - 1 && (
            <div
              key={idx}
              style={{ top: `${(idx + 1) * (100 / players.length)}%` }}
              className="absolute inset-x-0 h-1 border-t-4 border-dashed border-yellow-500/40 pointer-events-none"
            />
          )
        ))}

        {/* Checkered Finish Line Banner */}
        {showFinishLine && (
          <div 
            className="absolute left-[88%] inset-y-0 w-4 bg-[repeating-conic-gradient(#000_0_25%,#fff_0_50%)] bg-[size:8px_8px] border-l-2 border-r-2 border-yellow-500 z-20 shadow-[0_0_15px_rgba(234,179,8,0.3)]"
            title="Finish Line"
          />
        )}

        {/* Dynamic Lanes */}
        {players.map((p, idx) => {
          const carColor = CAR_COLORS[idx % CAR_COLORS.length];
          return (
            <div
              key={p.id}
              style={{ height: `${laneHeight}px` }}
              className="relative w-full flex items-center"
            >
              {/* Lane number */}
              <span className="absolute left-2 text-[10px] font-bold text-slate-800 uppercase tracking-widest pointer-events-none">
                LANE {idx + 1}
              </span>

              {/* Dynamic Car Wrapper */}
              <div
                ref={(el) => { carsRef.current[idx] = el; }}
                className="absolute left-[3%] z-10 flex items-center gap-1.5 origin-center"
              >
                {/* Exhaust Fire Particles */}
                {exhaustStates[idx] && animationsEnabled && (
                  <motion.span
                    animate={{ scale: [1, 1.4, 1], x: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 0.15 }}
                    className="text-lg select-none mr-[-6px]"
                  >
                    🔥
                  </motion.span>
                )}

                {/* Vector SVG Car */}
                <svg className="w-16 h-8 drop-shadow-[0_4px_6px_rgba(0,0,0,0.4)]" viewBox="0 0 100 50" fill="none">
                  {/* Underglow neon shadow */}
                  <ellipse cx="50" cy="38" rx="40" ry="6" fill={carColor} opacity="0.3" className="blur-sm animate-pulse" />
                  
                  {/* Car Chassis */}
                  <path d="M 10 30 L 16 18 L 38 14 L 75 14 L 88 24 L 95 32 L 95 38 L 5 38 Z" fill={carColor} />
                  
                  {/* Spoiler wing */}
                  <rect x="5" y="10" width="6" height="12" rx="1" fill="#0f172a" />
                  <path d="M 2 9 L 16 9 L 14 12 L 4 12 Z" fill="#1e293b" />
                  
                  {/* Cabin Windows */}
                  <path d="M 40 18 L 55 18 L 70 24 L 40 24 Z" fill="#22d3ee" opacity="0.85" />
                  
                  {/* Wheels */}
                  <circle cx="24" cy="38" r="9" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
                  <circle cx="76" cy="38" r="9" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
                  <circle cx="24" cy="38" r="3.5" fill="#e2e8f0" />
                  <circle cx="76" cy="38" r="3.5" fill="#e2e8f0" />
                </svg>

                {/* Small driver indicator avatar bubble */}
                <div className="absolute top-[-16px] left-[32px] scale-[0.6] opacity-90 border-2 border-slate-900 rounded-full bg-slate-950/60 p-0.5 shadow-md">
                  <Avatar name={p.name} gender={p.gender} size="sm" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Label and countdown indicator */}
      <div className="h-10 text-center flex items-center justify-center mt-4">
        {phase === 'countdown' && countdown > 0 && (
          <motion.div
            key={countdown}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.3, opacity: 1 }}
            className="font-game font-black text-4xl text-cyan-400 text-glow-cyan"
          >
            {countdown}
          </motion.div>
        )}
        {phase === 'racing' && (
          <div className="font-game font-bold text-sm text-slate-400 animate-pulse">
            Pedal to the metal! 🏎️💨
          </div>
        )}
        {phase === 'finished' && (
          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-game font-bold text-base text-indigo-300"
          >
            {players[winnerIndex]?.name} takes the checkered flag!
          </motion.div>
        )}
      </div>
    </div>
  );
};
