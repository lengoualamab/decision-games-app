import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Avatar } from '../Avatar';
import type { GenderType } from '../Avatar';
import { useSound } from '../../hooks/useSound';
import { useGame } from '../../context/GameContext';

interface RunningRaceProps {
  players: { id: number; name: string; gender: GenderType }[];
  winnerIndex: number;
  onFinished: () => void;
}

export const RunningRace: React.FC<RunningRaceProps> = ({
  players,
  winnerIndex,
  onFinished,
}) => {
  const { animationsEnabled } = useGame();
  const { playClick, playHit, playWhoosh } = useSound();

  const runnersRef = useRef<(HTMLDivElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<'countdown' | 'racing' | 'finished'>('countdown');
  const [countdown, setCountdown] = useState<number>(3);
  const [showRibbon, setShowRibbon] = useState<boolean>(true);

  // Initialize refs array
  useEffect(() => {
    runnersRef.current = runnersRef.current.slice(0, players.length);
  }, [players]);

  useEffect(() => {
    // Countdown sequence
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

    const activeRunners = runnersRef.current.filter(Boolean);
    if (activeRunners.length !== players.length) return;

    if (!animationsEnabled) {
      // Reduced motion bypass
      activeRunners.forEach((runner, idx) => {
        if (idx === winnerIndex) {
          gsap.set(runner, { left: '88%' });
        } else {
          // Spread losers
          gsap.set(runner, { left: `${60 + (idx % 3) * 8}%` });
        }
      });
      setTimeout(() => {
        setPhase('finished');
        setShowRibbon(false);
        playHit();
        setTimeout(onFinished, 1500);
      }, 1000);
      return;
    }

    // Set initial positions
    activeRunners.forEach((runner) => gsap.set(runner, { left: '5%', rotation: 0 }));

    // Animate each runner
    activeRunners.forEach((runner, idx) => {
      const isWinner = idx === winnerIndex;
      const t = gsap.timeline();

      // Individual randomized race characteristics
      const startSpeed = 1.8 + Math.random() * 0.5;
      const tripDuration = 1.5 + Math.random() * 0.5;
      const endSpeed = 3.0 + Math.random() * 0.6;

      // 1. Initial Sprint
      t.to(runner, { 
        left: `${25 + Math.random() * 8}%`, 
        duration: startSpeed, 
        ease: 'sine.inOut' 
      })
      // 2. Stumble / Friction
      .to(runner, {
        left: `${20 + Math.random() * 6}%`,
        duration: tripDuration,
        ease: 'power1.out',
        onStart: () => {
          if (!isWinner && Math.random() < 0.7) {
            // Unfortunate losers trip/rotation
            gsap.to(runner, { rotation: -15, yoyo: true, repeat: 1, duration: 0.25 });
            playHit();
          }
        }
      })
      // 3. Acceleration
      .to(runner, {
        left: isWinner ? '88%' : `${68 + Math.random() * 10}%`,
        duration: endSpeed,
        ease: 'power2.in',
        onStart: () => {
          if (isWinner || Math.random() < 0.3) {
            playWhoosh();
          }
        }
      })
      // 4. Cross Finish Line
      .to(runner, {
        left: isWinner ? '95%' : `${74 + Math.random() * 8}%`,
        duration: 0.8,
        ease: 'none',
        onComplete: () => {
          if (isWinner) {
            setShowRibbon(false);
            playHit();
            setPhase('finished');
            setTimeout(onFinished, 2000);
          }
        }
      });
    });
  };

  // Adjust track height based on player count
  const laneHeight = Math.min(80, Math.max(45, 260 / players.length));
  const trackHeight = players.length * laneHeight + 16; // Add margin

  return (
    <div className="flex flex-col items-center justify-between w-full p-4">
      {/* Title */}
      <div className="text-center mb-5">
        <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
          MINI-GAME: RUNNING RACE SPRINT
        </span>
      </div>

      {/* Dynamic Race Track Arena */}
      <div 
        ref={trackRef}
        style={{ height: `${trackHeight}px` }}
        className="relative w-full bg-slate-900/60 border border-white/10 rounded-3xl overflow-hidden shadow-inner flex flex-col justify-around py-2 transition-all duration-300"
      >
        {/* Draw Lane lines */}
        {players.map((_, idx) => (
          idx < players.length - 1 && (
            <div 
              key={idx}
              style={{ top: `${(idx + 1) * (100 / players.length)}%` }}
              className="absolute inset-x-0 h-0.5 border-t border-dashed border-white/15 pointer-events-none"
            />
          )
        ))}

        {/* Vertical pre-finish line */}
        <div className="absolute left-[85%] inset-y-0 w-0.5 bg-white/20" />
        
        {/* Red Finish Ribbon */}
        {showRibbon && (
          <div 
            className="absolute left-[87%] inset-y-0 w-1.5 bg-gradient-to-b from-rose-500 via-red-500 to-rose-600 shadow-[0_0_10px_rgba(239,68,68,0.5)] z-20"
            title="Finish Line"
          />
        )}

        {/* Lanes */}
        {players.map((p, idx) => (
          <div 
            key={p.id}
            style={{ height: `${laneHeight}px` }}
            className="relative w-full flex items-center"
          >
            <div 
              ref={(el) => { runnersRef.current[idx] = el; }}
              className="absolute left-[5%] z-10 transition-transform duration-75"
            >
              <Avatar
                name={p.name}
                gender={p.gender}
                size="sm"
                state={
                  phase === 'racing' ? 'running' : 
                  phase === 'finished' && idx === winnerIndex ? 'winner' : 
                  phase === 'finished' ? 'loser' : 'idle'
                }
              />
            </div>
            {/* Lane label */}
            <span className="absolute left-2 text-[9px] font-bold text-slate-700 uppercase tracking-widest">
              L{idx + 1}
            </span>
          </div>
        ))}
      </div>

      {/* Countdown or label */}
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
            Sprinting to the ribbon! 🏃‍♂️💨
          </div>
        )}
        {phase === 'finished' && (
          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-game font-bold text-lg text-indigo-300"
          >
            {players[winnerIndex]?.name} wins the sprint!
          </motion.div>
        )}
      </div>
    </div>
  );
};
