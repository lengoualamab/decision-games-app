import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { Avatar } from '../Avatar';
import type { GenderType } from '../Avatar';
import { useSound } from '../../hooks/useSound';
import { useGame } from '../../context/GameContext';

interface DanceBattleProps {
  players: { id: number; name: string; gender: GenderType }[];
  winnerIndex: number;
  onFinished: () => void;
}

interface CrowdCheer {
  id: number;
  text: string;
  x: number;
  speed: number;
}

export const DanceBattle: React.FC<DanceBattleProps> = ({
  players,
  winnerIndex,
  onFinished,
}) => {
  const { animationsEnabled } = useGame();
  const { playClick, playApplause, playWhoosh } = useSound();

  const [phase, setPhase] = useState<'intro' | 'dancing' | 'finished'>('intro');
  const [meters, setMeters] = useState<number[]>([]);
  const [cheers, setCheers] = useState<CrowdCheer[]>([]);
  const cheerId = useRef<number>(0);

  const floorRef = useRef<HTMLDivElement | null>(null);

  // Initialize progress bars array
  useEffect(() => {
    setMeters(players.map(() => 0));
  }, [players]);

  useEffect(() => {
    // Intro delay, then start dancing
    const introTimeout = setTimeout(() => {
      startDance();
    }, 1000);

    playClick();

    return () => clearTimeout(introTimeout);
  }, []);

  const addCrowdCheer = (emoji: string) => {
    const newCheer = {
      id: cheerId.current++,
      text: emoji,
      x: Math.random() * 80 + 10,
      speed: Math.random() * 2 + 2,
    };
    setCheers((prev) => [...prev, newCheer]);

    // Cleanup
    setTimeout(() => {
      setCheers((prev) => prev.filter((c) => c.id !== newCheer.id));
    }, 1200);
  };

  const startDance = () => {
    setPhase('dancing');
    playApplause();

    // Floor neon grid animation
    if (floorRef.current && animationsEnabled) {
      gsap.to(floorRef.current, {
        backgroundPosition: '120px 120px',
        duration: 2.5,
        repeat: -1,
        ease: 'none'
      });
    }

    // Applause meter progression
    const duration = 5.5; // seconds
    const intervals = 55;
    let tickCount = 0;

    const interval = setInterval(() => {
      tickCount++;
      const progress = tickCount / intervals;

      setMeters(() => {
        return players.map((_, idx) => {
          if (idx === winnerIndex) {
            return Math.min(100, Math.floor(progress * 100 + Math.random() * 8));
          } else {
            // Losers cap at 80%
            return Math.min(80, Math.floor(progress * 74 + Math.random() * 6));
          }
        });
      });

      // Add crowd float comments
      if (tickCount % 5 === 0) {
        const emojis = ['👏', '🔥', '🙌', '🥳', '💃', '🕺', '💫', '⚡'];
        addCrowdCheer(emojis[Math.floor(Math.random() * emojis.length)]);
      }

      if (tickCount >= intervals) {
        clearInterval(interval);
        finishDance();
      }
    }, (duration * 1000) / intervals);
  };

  const finishDance = () => {
    setPhase('finished');
    playWhoosh();
    setTimeout(() => {
      onFinished();
    }, 2000);
  };

  // Sizing adjusters based on player count
  const columnsCount = players.length <= 4 ? 'grid-cols-2' : 'grid-cols-3 sm:grid-cols-4';

  return (
    <div className="flex flex-col items-center justify-between w-full p-4">
      {/* Title */}
      <div className="text-center mb-4">
        <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
          MINI-GAME: DANCE BATTLE ARENA
        </span>
      </div>

      {/* Dance Arena */}
      <div 
        className="relative w-full h-[250px] bg-slate-950 border border-white/10 rounded-3xl overflow-hidden shadow-inner flex flex-col justify-between p-4"
      >
        {/* Spotlights */}
        {phase === 'dancing' && animationsEnabled && (
          <>
            <div className="absolute top-0 left-[15%] w-[120px] h-[220px] bg-gradient-to-b from-pink-500/15 to-transparent blur-md origin-top animate-[float_4s_ease-in-out_infinite]" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
            <div className="absolute top-0 right-[15%] w-[120px] h-[220px] bg-gradient-to-b from-cyan-500/15 to-transparent blur-md origin-top animate-[float_5s_ease-in-out_infinite_reverse]" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
          </>
        )}

        {/* Disco Grid Floor */}
        <div 
          ref={floorRef}
          className="absolute inset-x-0 bottom-0 h-28 opacity-20 z-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(236,72,153,0.3) 1px, transparent 1px), radial-gradient(circle, rgba(59,130,246,0.3) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 10px 10px',
          }}
        />

        {/* Floating Applause Cheers */}
        <div className="absolute inset-0 pointer-events-none z-20">
          <AnimatePresence>
            {cheers.map((c) => (
              <motion.div
                key={c.id}
                className="absolute text-2xl select-none"
                style={{ left: `${c.x}%`, bottom: '25px' }}
                initial={{ y: 0, opacity: 0, scale: 0.5 }}
                animate={{ y: -180, opacity: [0, 1, 1, 0], scale: [0.5, 1.2, 1] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              >
                {c.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Player Applause Meters Grid */}
        <div className={`w-full grid ${columnsCount} gap-2 z-10 max-h-[80px] overflow-y-auto`}>
          {players.map((p, idx) => (
            <div key={p.id} className="bg-slate-900/60 p-1.5 rounded-xl border border-white/5">
              <div className="flex justify-between text-[8px] font-bold text-slate-300 mb-0.5 select-none">
                <span className="truncate max-w-[65%]">{p.name}</span>
                <span>{meters[idx] || 0}%</span>
              </div>
              <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-gradient-to-r transition-all duration-100 ${
                    idx === winnerIndex 
                      ? 'from-pink-500 to-purple-500' 
                      : 'from-blue-600 to-cyan-500'
                  }`} 
                  style={{ width: `${meters[idx] || 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Dancing Avatars Row */}
        <div className="w-full flex flex-wrap justify-around items-end z-10 mb-2 gap-2 max-h-[120px] overflow-y-auto pr-1">
          {players.map((p, idx) => (
            <Avatar
              key={p.id}
              name={p.name}
              gender={p.gender}
              size="sm"
              state={
                phase === 'dancing' ? 'dancing' : 
                phase === 'finished' && idx === winnerIndex ? 'winner' : 
                phase === 'finished' ? 'loser' : 'idle'
              }
            />
          ))}
        </div>
      </div>

      {/* Message Label */}
      <div className="h-10 text-center flex items-center justify-center mt-4">
        {phase === 'intro' && (
          <div className="font-game font-bold text-sm text-purple-400 animate-pulse">
            Show us your moves! 💃🕺
          </div>
        )}
        {phase === 'dancing' && (
          <div className="font-game font-bold text-sm text-pink-400 text-glow-pink">
            HEAR THEM CHEER! 👏🔊
          </div>
        )}
        {phase === 'finished' && (
          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-game font-bold text-base text-indigo-300"
          >
            {players[winnerIndex]?.name} out-danced everyone!
          </motion.div>
        )}
      </div>
    </div>
  );
};
