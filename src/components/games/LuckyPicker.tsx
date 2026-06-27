import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Avatar } from '../Avatar';
import type { GenderType } from '../Avatar';
import { useSound } from '../../hooks/useSound';
import { useGame } from '../../context/GameContext';

interface LuckyPickerProps {
  players: { id: number; name: string; gender: GenderType }[];
  winnerIndex: number;
  onFinished: () => void;
}

type RPSChoice = 'rock' | 'paper' | 'scissors';

export const LuckyPicker: React.FC<LuckyPickerProps> = ({
  players,
  winnerIndex,
  onFinished,
}) => {
  const { animationsEnabled } = useGame();
  const { playClick, playHit, playWhoosh } = useSound();

  const [countdown, setCountdown] = useState<number>(5);
  const [phase, setPhase] = useState<'shaking' | 'reveal' | 'celebrating'>('shaking');

  // 2-Player classic choices
  const [p1Choice, setP1Choice] = useState<RPSChoice>('rock');
  const [p2Choice, setP2Choice] = useState<RPSChoice>('rock');

  const isMultiplayer = players.length > 2;

  const emojiMap = {
    rock: '✊',
    paper: '✋',
    scissors: '✌️',
  };

  useEffect(() => {
    // Countdown sequence
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) {
          playClick();
          return prev - 1;
        } else {
          clearInterval(interval);
          handleReveal();
          return 0;
        }
      });
    }, 1000);

    playClick();

    return () => clearInterval(interval);
  }, []);

  const handleReveal = () => {
    if (!isMultiplayer) {
      // Classic 2-Player calculation
      const winningPairs: { win: RPSChoice; lose: RPSChoice }[] = [
        { win: 'rock', lose: 'scissors' },
        { win: 'paper', lose: 'rock' },
        { win: 'scissors', lose: 'paper' },
      ];
      
      const pairIndex = Math.floor(Math.random() * winningPairs.length);
      const chosenPair = winningPairs[pairIndex];

      if (winnerIndex === 0) {
        setP1Choice(chosenPair.win);
        setP2Choice(chosenPair.lose);
      } else {
        setP1Choice(chosenPair.lose);
        setP2Choice(chosenPair.win);
      }
    }

    setPhase('reveal');
    playHit();

    // Transition to celebration
    setTimeout(() => {
      setPhase('celebrating');
      playWhoosh();
      
      setTimeout(() => {
        onFinished();
      }, 2500);
    }, 2500);
  };

  // Fist shake (2-Player RPS)
  const getFistAnimation = (side: 'left' | 'right') => {
    if (!animationsEnabled) return {};
    if (phase === 'shaking') {
      return {
        y: [0, -25, 0],
        rotate: side === 'left' ? [0, 5, 0] : [0, -5, 0],
        transition: {
          repeat: Infinity,
          duration: 0.5,
          ease: 'easeInOut' as any,
        },
      };
    }
    return {};
  };

  // Chest / Box bounce shake (Multiplayer)
  const getBoxShake = () => {
    if (!animationsEnabled || phase !== 'shaking') return {};
    return {
      y: [0, -6, 0],
      rotate: [0, -3, 3, -3, 0],
      transition: {
        repeat: Infinity,
        duration: 0.45,
        ease: 'easeInOut' as any
      }
    };
  };

  const columnsCount = players.length <= 4 ? 'grid-cols-2' : 'grid-cols-3 sm:grid-cols-4';

  return (
    <div className="flex flex-col items-center justify-between w-full p-4">
      {/* Title */}
      <div className="text-center mb-5">
        <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
          MINI-GAME: {isMultiplayer ? 'LUCKY CHEST PICKER' : 'ROCK, PAPER, SCISSORS'}
        </span>
      </div>

      {/* Main Arena */}
      {!isMultiplayer ? (
        /* 2-Player classic RPS */
        <div className="flex justify-between items-center w-full my-8 min-h-[160px] relative">
          <div className="flex flex-col items-center">
            <Avatar
              name={players[0].name}
              gender={players[0].gender}
              size="md"
              state={phase === 'celebrating' && winnerIndex === 0 ? 'winner' : phase === 'celebrating' ? 'loser' : 'idle'}
            />
          </div>

          <div className="flex items-center justify-center gap-12 relative flex-1">
            <motion.div
              animate={getFistAnimation('left')}
              className="text-6xl sm:text-7xl select-none"
              style={{ transform: 'scaleX(-1)' }}
            >
              {phase === 'shaking' ? '✊' : emojiMap[p1Choice]}
            </motion.div>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {phase === 'shaking' && countdown > 0 ? (
                <motion.div
                  key={countdown}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [1, 1.4, 1], opacity: 1 }}
                  className="font-game font-extrabold text-5xl sm:text-6xl text-purple-400 text-glow-purple"
                >
                  {countdown}
                </motion.div>
              ) : phase === 'reveal' ? (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="font-game font-black text-3xl sm:text-4xl text-rose-500 text-glow-pink"
                >
                  GO!
                </motion.div>
              ) : (
                <div className="font-game font-bold text-lg text-slate-500">VS</div>
              )}
            </div>

            <motion.div
              animate={getFistAnimation('right')}
              className="text-6xl sm:text-7xl select-none"
            >
              {phase === 'shaking' ? '✊' : emojiMap[p2Choice]}
            </motion.div>
          </div>

          <div className="flex flex-col items-center">
            <Avatar
              name={players[1].name}
              gender={players[1].gender}
              size="md"
              state={phase === 'celebrating' && winnerIndex === 1 ? 'winner' : phase === 'celebrating' ? 'loser' : 'idle'}
            />
          </div>
        </div>
      ) : (
        /* Multiplayer Lucky Chests */
        <div className="w-full my-6 flex flex-col items-center relative">
          
          {/* Central floating countdown number */}
          {phase === 'shaking' && countdown > 0 && (
            <motion.div
              key={countdown}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [1, 1.3, 1], opacity: 1 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 font-game font-extrabold text-5xl sm:text-6xl text-purple-400 text-glow-purple pointer-events-none"
            >
              {countdown}
            </motion.div>
          )}

          {/* Chests Grids */}
          <div className={`grid ${columnsCount} gap-4 w-full justify-center max-h-[220px] overflow-y-auto pr-1`}>
            {players.map((p, idx) => {
              const isWinner = idx === winnerIndex;
              return (
                <div key={p.id} className="flex flex-col items-center gap-2">
                  {/* Floating Chest */}
                  <motion.div
                    animate={getBoxShake()}
                    className="relative w-20 h-20 flex items-center justify-center bg-slate-900/60 border border-white/10 rounded-2xl cursor-pointer"
                  >
                    {phase === 'shaking' ? (
                      <span className="text-4xl select-none animate-[float_3s_ease-in-out_infinite]">🎁</span>
                    ) : (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1.15 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        className="text-4xl select-none"
                      >
                        {isWinner ? '🏆' : '💨'}
                      </motion.div>
                    )}

                    {/* Small avatar corner badge */}
                    <div className="absolute bottom-[-10px] right-[-10px] scale-[0.6] opacity-90">
                      <Avatar name={p.name} gender={p.gender} size="sm" />
                    </div>
                  </motion.div>

                  {/* Player Name label */}
                  <span className="text-[10px] font-bold text-slate-400 truncate max-w-[80px] mt-2 select-none">
                    {p.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Results status banner label */}
      <div className="h-10 text-center flex items-center justify-center">
        {phase === 'celebrating' && (
          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-game font-bold text-base text-indigo-300"
          >
            {players[winnerIndex]?.name} picked the lucky chest!
          </motion.div>
        )}
      </div>
    </div>
  );
};
