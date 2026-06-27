import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { Avatar } from '../Avatar';
import type { GenderType } from '../Avatar';
import { useSound } from '../../hooks/useSound';
import { useGame } from '../../context/GameContext';

interface BoxFightProps {
  players: { id: number; name: string; gender: GenderType }[];
  winnerIndex: number;
  onFinished: () => void;
}

interface FightFx {
  id: number;
  text: string;
  x: string;
  y: string;
}

export const BoxFight: React.FC<BoxFightProps> = ({
  players,
  winnerIndex,
  onFinished,
}) => {
  const { animationsEnabled } = useGame();
  const { playClick, playHit, playWhoosh } = useSound();

  const fightersRef = useRef<(HTMLDivElement | null)[]>([]);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<'intro' | 'fighting' | 'finished'>('intro');
  const [fighterStates, setFighterStates] = useState<('idle' | 'fighting' | 'winner' | 'loser')[]>([]);
  const [fxs, setFxs] = useState<FightFx[]>([]);
  const fxIdCounter = useRef<number>(0);

  // Sync state length with players
  useEffect(() => {
    fightersRef.current = fightersRef.current.slice(0, players.length);
    setFighterStates(players.map(() => 'idle'));
  }, [players]);

  useEffect(() => {
    const introTimeout = setTimeout(() => {
      startBoxFight();
    }, 1000);

    playClick();

    return () => clearTimeout(introTimeout);
  }, []);

  const addFightFx = (emoji: string, xPos: string, yPos: string) => {
    const newFx = {
      id: fxIdCounter.current++,
      text: emoji,
      x: xPos,
      y: yPos,
    };
    setFxs((prev) => [...prev, newFx]);
    
    setTimeout(() => {
      setFxs((prev) => prev.filter((fx) => fx.id !== newFx.id));
    }, 600);
  };

  const startBoxFight = () => {
    setPhase('fighting');
    setFighterStates(players.map(() => 'fighting'));

    const activeFighters = fightersRef.current.filter(Boolean);
    const arena = arenaRef.current;
    if (activeFighters.length !== players.length || !arena) return;

    if (!animationsEnabled) {
      // Reduced motion fallback
      setTimeout(() => {
        setFighterStates(players.map((_, idx) => idx === winnerIndex ? 'winner' : 'loser'));
        playHit();
        setPhase('finished');
        setTimeout(onFinished, 1500);
      }, 1500);
      return;
    }

    const timeline = gsap.timeline({
      onComplete: () => {
        setPhase('finished');
        // Winner victory bounce
        const winnerNode = activeFighters[winnerIndex];
        if (winnerNode) {
          gsap.to(winnerNode, {
            y: -75,
            duration: 0.35,
            yoyo: true,
            repeat: 2,
            ease: 'power1.out',
            onStart: () => {
              playHit();
              addFightFx('👑🥊', winnerNode.style.left, '15%');
            }
          });
        }
        
        setTimeout(() => {
          onFinished();
        }, 2200);
      }
    });

    // Positions mapping
    activeFighters.forEach((node, idx) => {
      if (node) {
        const initialLeft = 10 + idx * (80 / Math.max(1, players.length - 1));
        gsap.set(node, { left: `${initialLeft}%`, y: 0, rotation: 0 });
        
        // Minor boxing idle bounce
        gsap.to(node, { 
          y: -10, 
          duration: 0.2 + Math.random() * 0.15, 
          repeat: -1, 
          yoyo: true, 
          ease: 'sine.inOut' 
        });
      }
    });

    const loserIndices = players
      .map((_, idx) => idx)
      .filter((idx) => idx !== winnerIndex);
    
    // Shuffle knockouts
    for (let i = loserIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = loserIndices[i];
      loserIndices[i] = loserIndices[j];
      loserIndices[j] = temp;
    }

    // Extended Sparring Timing: Fight runs for exactly 7.0 seconds of combat suspense
    const totalCombatTime = 7.0; 
    const delayPerKnock = totalCombatTime / Math.max(1, loserIndices.length);

    loserIndices.forEach((loserIdx, step) => {
      const startAtTime = step * delayPerKnock;
      const loserNode = activeFighters[loserIdx];
      
      const aggressorIdx = winnerIndex;
      const aggressorNode = activeFighters[aggressorIdx];

      if (!loserNode || !aggressorNode) return;

      // Add sparring jabs before the final knockout punch!
      if (step === 0) {
        // Sparring jab 1
        timeline.add(() => {
          const lNode = activeFighters[loserIdx];
          const aNode = activeFighters[winnerIndex];
          if (lNode && aNode) {
            playWhoosh();
            gsap.to(aNode, {
              left: `${parseFloat(lNode.style.left) - (winnerIndex > loserIdx ? 12 : -12)}%`,
              duration: 0.25,
              yoyo: true,
              repeat: 1,
              ease: 'power1.out',
              onComplete: () => {
                playHit();
                addFightFx('🥊💥', lNode.style.left, '45%');
              }
            });
          }
        }, startAtTime + 0.15);
      }

      // Knockout punch sequence
      timeline.add(() => {
        const loserLeft = loserNode.style.left;
        const aggLeft = aggressorNode.style.left;

        // Kill idle bounce on nodes during jump
        gsap.killTweensOf(aggressorNode);
        gsap.killTweensOf(loserNode);

        playWhoosh();
        // Aggressor jumps to punch loser
        gsap.timeline()
          .to(aggressorNode, {
            left: loserLeft,
            y: -40,
            duration: 0.35,
            ease: 'power1.out',
            onComplete: () => {
              playHit();
              addFightFx(
                ['💥🥊', '💢🥊', '⚡🥊', '🥊💥'][step % 4], 
                loserLeft, 
                '35%'
              );
              
              setFighterStates((prev) => {
                const next = [...prev];
                next[loserIdx] = 'loser';
                return next;
              });

              // Loser box tumbles over sideways (90deg)
              gsap.to(loserNode, {
                y: 50,
                rotation: loserIdx > aggressorIdx ? 90 : -90,
                duration: 0.45,
                ease: 'power1.out'
              });

              // Aggressor bounces back
              gsap.to(aggressorNode, {
                left: aggLeft,
                y: 0,
                duration: 0.35,
                ease: 'power1.in',
                onComplete: () => {
                  // Resume bounce
                  gsap.to(aggressorNode, { 
                    y: -10, 
                    duration: 0.25, 
                    repeat: -1, 
                    yoyo: true, 
                    ease: 'sine.inOut' 
                  });
                }
              });
            }
          });
      }, startAtTime + delayPerKnock - 0.45);
    });

    // Crown winner
    timeline.add(() => {
      setFighterStates((prev) => {
        const next = [...prev];
        next[winnerIndex] = 'winner';
        return next;
      });
    }, totalCombatTime + 0.1);
  };

  return (
    <div className="flex flex-col items-center justify-between w-full p-4">
      {/* Title */}
      <div className="text-center mb-5">
        <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
          MINI-GAME: BOX FIGHTING SHOWDOWN
        </span>
      </div>

      {/* Boxing Ring Arena */}
      <div 
        ref={arenaRef}
        className="relative w-full h-[230px] bg-slate-950 border-4 border-rose-600/30 rounded-3xl overflow-hidden shadow-inner flex items-end justify-between p-6"
      >
        {/* Ring grid lines */}
        <div className="absolute inset-x-0 bottom-4 h-0.5 bg-rose-500/10 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-12 h-0.5 bg-rose-500/10 pointer-events-none" />

        {/* Fight Hit Effects */}
        <AnimatePresence>
          {fxs.map((fx) => (
            <motion.div
              key={fx.id}
              className="absolute text-4xl select-none z-30 pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
              style={{ left: fx.x, top: fx.y }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [1, 1.4, 1], opacity: 1, y: -20 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              {fx.text}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Box Fighters */}
        {players.map((p, idx) => {
          const isLoser = fighterStates[idx] === 'loser';
          return (
            <div 
              key={p.id}
              ref={(el) => { fightersRef.current[idx] = el; }}
              className="absolute bottom-6 z-10 origin-bottom"
              style={{ left: `${10 + idx * (80 / Math.max(1, players.length - 1))}%` }}
            >
              {/* Card Box character wrapper */}
              <div className={`p-2.5 rounded-2xl bg-slate-900/90 border-2 relative shadow-md transition-colors ${
                fighterStates[idx] === 'winner' ? 'border-yellow-400 shadow-yellow-500/20' : 
                isLoser ? 'border-rose-950 opacity-40' : 'border-slate-700/60'
              }`}>
                {/* Boxer Glove Emojis */}
                {!isLoser && (
                  <>
                    <motion.span 
                      animate={fighterStates[idx] === 'fighting' ? { x: [-2, 4, -2], rotate: [-5, 10, -5] } : {}}
                      transition={{ repeat: Infinity, duration: 0.3, delay: idx * 0.1 }}
                      className="absolute left-[-16px] top-1/2 -translate-y-1/2 text-lg select-none pointer-events-none"
                    >
                      🥊
                    </motion.span>
                    <motion.span 
                      animate={fighterStates[idx] === 'fighting' ? { x: [2, -4, 2], rotate: [5, -10, 5] } : {}}
                      transition={{ repeat: Infinity, duration: 0.35, delay: idx * 0.15 }}
                      className="absolute right-[-16px] top-1/2 -translate-y-1/2 text-lg select-none pointer-events-none"
                    >
                      🥊
                    </motion.span>
                  </>
                )}

                {/* Avatar inside Box */}
                <Avatar
                  name={p.name}
                  gender={p.gender}
                  size="sm"
                  state={fighterStates[idx] || 'idle'}
                />

                {/* Boxer name */}
                <div className="text-[8px] font-bold text-slate-400 mt-1 truncate max-w-[50px] text-center uppercase">
                  {p.name}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Countdown or label */}
      <div className="h-10 text-center flex items-center justify-center mt-4">
        {phase === 'intro' && (
          <div className="font-game font-bold text-sm text-rose-500 animate-pulse text-glow-pink">
            FIGHT ROUND START! 🥊
          </div>
        )}
        {phase === 'fighting' && (
          <div className="font-game font-bold text-xs text-slate-400 animate-pulse">
            Sparring and trading blows... 🥊💥
          </div>
        )}
        {phase === 'finished' && (
          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-game font-bold text-base text-indigo-300"
          >
            {players[winnerIndex]?.name} is the boxing champion!
          </motion.div>
        )}
      </div>
    </div>
  );
};
