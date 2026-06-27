import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Avatar } from '../Avatar';
import type { GenderType } from '../Avatar';
import { useSound } from '../../hooks/useSound';
import { useGame } from '../../context/GameContext';

interface CoinFlipProps {
  players: { id: number; name: string; gender: GenderType }[];
  winnerIndex: number;
  onFinished: () => void;
}

export const CoinFlip: React.FC<CoinFlipProps> = ({
  players,
  winnerIndex,
  onFinished,
}) => {
  const { animationsEnabled } = useGame();
  const { playFlip, playHit, playWhoosh } = useSound();
  
  const coinRef = useRef<HTMLDivElement | null>(null);
  const diceRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<'idle' | 'flipping' | 'reveal' | 'celebrating'>('idle');
  const [sideLanded, setSideLanded] = useState<'heads' | 'tails'>('heads'); 

  // Dice face assignments (For multiplayer)
  const [diceFaces, setDiceFaces] = useState<{ label: string; playerIdx: number }[]>([]);

  const isMultiplayer = players.length > 2;

  useEffect(() => {
    if (isMultiplayer) {
      // Assign the winner to the front face (Face 1), and distribute other players randomly to other faces
      const otherPlayers = players
        .map((p, idx) => ({ label: p.name, playerIdx: idx }))
        .filter((item) => item.playerIdx !== winnerIndex);
      
      // Shuffle other players
      for (let i = otherPlayers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = otherPlayers[i];
        otherPlayers[i] = otherPlayers[j];
        otherPlayers[j] = temp;
      }

      const faces = [
        { label: players[winnerIndex].name, playerIdx: winnerIndex }, // Front (Winner!)
        ...otherPlayers,
      ];

      // Fill remaining faces up to 6 with copy elements if players < 6
      while (faces.length < 6) {
        faces.push({ label: players[winnerIndex].name, playerIdx: winnerIndex });
      }

      setDiceFaces(faces.slice(0, 6));
    }

    // Auto launch flip after 1 second
    const delayTimeout = setTimeout(() => {
      if (isMultiplayer) {
        handleDiceRoll();
      } else {
        handleCoinFlip();
      }
    }, 1000);

    return () => clearTimeout(delayTimeout);
  }, [players, winnerIndex]);

  const handleCoinFlip = () => {
    if (!coinRef.current || !shadowRef.current) return;
    setPhase('flipping');
    playWhoosh();

    const coin = coinRef.current;
    const shadow = shadowRef.current;

    const flipRotations = winnerIndex === 0 ? 1440 : 1620; // 4 rotations (Heads) vs 4.5 (Tails)
    setSideLanded(winnerIndex === 0 ? 'heads' : 'tails');

    let tickCount = 0;
    const tickInterval = setInterval(() => {
      if (tickCount < 35) {
        playFlip();
        tickCount++;
      } else {
        clearInterval(tickInterval);
      }
    }, 130);

    if (!animationsEnabled) {
      setTimeout(() => {
        clearInterval(tickInterval);
        setPhase('reveal');
        playHit();
        setTimeout(() => {
          setPhase('celebrating');
          setTimeout(onFinished, 1500);
        }, 1000);
      }, 500);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        clearInterval(tickInterval);
        setPhase('reveal');
        playHit();
        setTimeout(() => {
          setPhase('celebrating');
          setTimeout(onFinished, 2500);
        }, 2000);
      }
    });

    tl.to(coin, { y: -200, rotateY: flipRotations * 2, duration: 2.8, ease: 'power2.out' })
      .to(coin, { y: 0, duration: 2.2, ease: 'power2.in' });

    gsap.to(shadow, { scale: 0.3, opacity: 0.15, duration: 2.8, ease: 'power2.out', yoyo: true, repeat: 1 });
  };

  const handleDiceRoll = () => {
    if (!diceRef.current || !shadowRef.current) return;
    setPhase('flipping');
    playWhoosh();

    const dice = diceRef.current;
    const shadow = shadowRef.current;

    // Dice always lands flat showing Front face (Face 1 = Winner Index)
    // Hence we spin multiples of 360 to land exactly at (0, 0, 0) relative rotation
    const targetX = 1440; // 4 rotations
    const targetY = 1080; // 3 rotations

    let tickCount = 0;
    const tickInterval = setInterval(() => {
      if (tickCount < 45) {
        playFlip();
        tickCount++;
      } else {
        clearInterval(tickInterval);
      }
    }, 100);

    if (!animationsEnabled) {
      setTimeout(() => {
        clearInterval(tickInterval);
        setPhase('reveal');
        playHit();
        setTimeout(() => {
          setPhase('celebrating');
          setTimeout(onFinished, 1500);
        }, 1000);
      }, 500);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        clearInterval(tickInterval);
        setPhase('reveal');
        playHit();
        setTimeout(() => {
          setPhase('celebrating');
          setTimeout(onFinished, 2500);
        }, 2000);
      }
    });

    // Spin cube and bounce it up/down
    tl.to(dice, {
      y: -190,
      rotateX: targetX * 2,
      rotateY: targetY * 2,
      rotateZ: 1440,
      duration: 2.8,
      ease: 'power3.out',
    })
    .to(dice, {
      y: 0,
      duration: 2.2,
      ease: 'bounce.out', 
    });

    gsap.to(shadow, { scale: 0.25, opacity: 0.1, duration: 2.8, ease: 'power3.out', yoyo: true, repeat: 1 });
  };

  return (
    <div className="flex flex-col items-center justify-between w-full p-4">
      {/* Game Mode Title */}
      <div className="text-center mb-6">
        <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
          MINI-GAME: {isMultiplayer ? 'MULTIPLAYER DICE ROLL' : 'COIN FLIP BATTLE'}
        </span>
      </div>

      {/* Arena container */}
      <div className="flex justify-between items-center w-full my-4 relative min-h-[220px]">
        
        {/* Left Indicator (Heads/P1 if 2 players) */}
        {!isMultiplayer && (
          <div className="flex flex-col items-center gap-2">
            <Avatar
              name={players[0].name}
              gender={players[0].gender}
              size="sm"
              state={phase === 'celebrating' && winnerIndex === 0 ? 'winner' : phase === 'celebrating' ? 'loser' : 'idle'}
            />
            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-[10px] font-semibold text-blue-300">Heads</span>
          </div>
        )}

        {/* 3D Spin Space */}
        <div className="flex flex-col items-center justify-center flex-1 h-[240px] relative" style={{ perspective: '1000px' }}>
          {/* Floor Shadow */}
          <div
            ref={shadowRef}
            className="absolute bottom-4 w-16 h-3 bg-slate-950 rounded-full opacity-50 blur-sm pointer-events-none"
          />

          {/* Render 3D COIN (If 2 players) */}
          {!isMultiplayer && (
            <div
              ref={coinRef}
              className="w-20 h-20 absolute"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Front (Heads) */}
              <div
                className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-300 via-amber-500 to-yellow-600 border border-yellow-200 flex items-center justify-center shadow-lg select-none"
                style={{ backfaceVisibility: 'hidden', zIndex: 2 }}
              >
                <div className="w-16 h-16 rounded-full border border-yellow-300/30 flex items-center justify-center bg-amber-600/30 font-game font-extrabold text-white text-2xl">
                  H
                </div>
              </div>

              {/* Back (Tails) */}
              <div
                className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-400 via-fuchsia-600 to-purple-800 border border-purple-300 flex items-center justify-center shadow-lg select-none"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <div className="w-16 h-16 rounded-full border border-purple-400/30 flex items-center justify-center bg-purple-900/30 font-game font-extrabold text-white text-2xl">
                  T
                </div>
              </div>
            </div>
          )}

          {/* Render 3D DICE (If 3+ players) */}
          {isMultiplayer && diceFaces.length === 6 && (
            <div
              ref={diceRef}
              className="w-24 h-24 absolute"
              style={{ 
                transformStyle: 'preserve-3d',
                transform: 'translateY(0) rotateX(0deg) rotateY(0deg) rotateZ(0deg)',
              }}
            >
              {/* Cube Faces */}
              {/* Face 1 (Front: winner) */}
              <div 
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-500 via-indigo-600 to-blue-600 border-2 border-purple-300 flex flex-col items-center justify-center shadow-xl select-none"
                style={{ transform: 'rotateY(0deg) translateZ(48px)', backfaceVisibility: 'hidden' }}
              >
                <span className="text-[10px] font-bold text-white mb-0.5">🏆</span>
                <span className="text-[9px] font-extrabold text-purple-200 truncate max-w-[80%]">
                  {diceFaces[0].label}
                </span>
              </div>

              {/* Face 2 (Back) */}
              <div 
                className="absolute inset-0 rounded-xl bg-slate-900 border border-slate-700/60 flex flex-col items-center justify-center shadow-xl select-none"
                style={{ transform: 'rotateY(180deg) translateZ(48px)', backfaceVisibility: 'hidden' }}
              >
                <span className="text-[8px] font-bold text-slate-500">2</span>
                <span className="text-[8px] font-bold text-slate-400 truncate max-w-[80%]">
                  {diceFaces[1].label}
                </span>
              </div>

              {/* Face 3 (Right) */}
              <div 
                className="absolute inset-0 rounded-xl bg-slate-900 border border-slate-700/60 flex flex-col items-center justify-center shadow-xl select-none"
                style={{ transform: 'rotateY(90deg) translateZ(48px)', backfaceVisibility: 'hidden' }}
              >
                <span className="text-[8px] font-bold text-slate-500">3</span>
                <span className="text-[8px] font-bold text-slate-400 truncate max-w-[80%]">
                  {diceFaces[2].label}
                </span>
              </div>

              {/* Face 4 (Left) */}
              <div 
                className="absolute inset-0 rounded-xl bg-slate-900 border border-slate-700/60 flex flex-col items-center justify-center shadow-xl select-none"
                style={{ transform: 'rotateY(-90deg) translateZ(48px)', backfaceVisibility: 'hidden' }}
              >
                <span className="text-[8px] font-bold text-slate-500">4</span>
                <span className="text-[8px] font-bold text-slate-400 truncate max-w-[80%]">
                  {diceFaces[3].label}
                </span>
              </div>

              {/* Face 5 (Top) */}
              <div 
                className="absolute inset-0 rounded-xl bg-slate-900 border border-slate-700/60 flex flex-col items-center justify-center shadow-xl select-none"
                style={{ transform: 'rotateX(90deg) translateZ(48px)', backfaceVisibility: 'hidden' }}
              >
                <span className="text-[8px] font-bold text-slate-500">5</span>
                <span className="text-[8px] font-bold text-slate-400 truncate max-w-[80%]">
                  {diceFaces[4].label}
                </span>
              </div>

              {/* Face 6 (Bottom) */}
              <div 
                className="absolute inset-0 rounded-xl bg-slate-900 border border-slate-700/60 flex flex-col items-center justify-center shadow-xl select-none"
                style={{ transform: 'rotateX(-90deg) translateZ(48px)', backfaceVisibility: 'hidden' }}
              >
                <span className="text-[8px] font-bold text-slate-500">6</span>
                <span className="text-[8px] font-bold text-slate-400 truncate max-w-[80%]">
                  {diceFaces[5].label}
                </span>
              </div>
            </div>
          )}

          {/* Flash Effect on impact */}
          {phase === 'reveal' && (
            <motion.div
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 0 }}
              className="absolute inset-0 rounded-3xl bg-white pointer-events-none z-10"
              transition={{ duration: 0.4 }}
            />
          )}
        </div>

        {/* Right Indicator (Tails/P2 if 2 players) */}
        {!isMultiplayer && (
          <div className="flex flex-col items-center gap-2">
            <Avatar
              name={players[1].name}
              gender={players[1].gender}
              size="sm"
              state={phase === 'celebrating' && winnerIndex === 1 ? 'winner' : phase === 'celebrating' ? 'loser' : 'idle'}
            />
            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-[10px] font-semibold text-purple-300">Tails</span>
          </div>
        )}
      </div>

      {/* Results banner label */}
      <div className="h-10 text-center flex items-center justify-center">
        {phase === 'reveal' && (
          <motion.div
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            className="font-game font-black text-xl text-yellow-400 text-glow-purple"
          >
            {isMultiplayer ? 'DICE LANDED ON WINNER!' : sideLanded === 'heads' ? 'HEADS!' : 'TAILS!'}
          </motion.div>
        )}
        {phase === 'celebrating' && (
          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-game font-bold text-base text-indigo-300"
          >
            {players[winnerIndex]?.name} wins the flip!
          </motion.div>
        )}
      </div>
    </div>
  );
};
