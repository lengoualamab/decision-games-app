import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { GlassCard } from '../components/GlassCard';
import { AnimatedButton } from '../components/AnimatedButton';
import {
  IoVolumeHighOutline,
  IoVolumeMuteOutline,
  IoEyeOutline,
  IoEyeOffOutline,
  IoSparklesOutline
} from 'react-icons/io5';

export const Home: React.FC = () => {
  const {
    navigateTo,
    soundEnabled,
    toggleSound,
    animationsEnabled,
    toggleAnimations
  } = useGame();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 20 } },
  } as const;

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-between p-6 z-10 max-w-6xl mx-auto w-full">
      {/* Settings Bar */}
      <div className="w-full flex justify-end items-center py-4">

        {/* Accessibility Panel */}
        <div className="flex gap-2">
          <button
            onClick={toggleSound}
            className="p-3 rounded-2xl bg-slate-900/60 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white transition-all shadow-md focus:outline-none"
            title={soundEnabled ? "Mute Sounds" : "Unmute Sounds"}
          >
            {soundEnabled ? <IoVolumeHighOutline className="w-5 h-5" /> : <IoVolumeMuteOutline className="w-5 h-5 text-rose-400" />}
          </button>
          <button
            onClick={toggleAnimations}
            className="p-3 rounded-2xl bg-slate-900/60 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white transition-all shadow-md focus:outline-none"
            title={animationsEnabled ? "Disable Animations" : "Enable Animations"}
          >
            {animationsEnabled ? <IoEyeOutline className="w-5 h-5" /> : <IoEyeOffOutline className="w-5 h-5 text-rose-400" />}
          </button>
        </div>
      </div>

      {/* Main Title Section */}
      <div className="text-center my-8 select-none">
        <motion.div
          initial={animationsEnabled ? { scale: 0.8, opacity: 0 } : { opacity: 1 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="relative inline-block"
        >
          {/* Sparkles */}
          {animationsEnabled && (
            <>
              <motion.div
                className="absolute -top-6 -left-8 text-yellow-400 text-3xl"
                animate={{ scale: [1, 1.2, 1], rotate: [0, 15, -15, 0] }}
                transition={{ repeat: Infinity, duration: 2.5 }}
              >
                <IoSparklesOutline />
              </motion.div>
              <motion.div
                className="absolute -bottom-4 -right-8 text-pink-400 text-3xl"
                animate={{ scale: [1, 1.3, 1], rotate: [0, -20, 20, 0] }}
                transition={{ repeat: Infinity, duration: 3, delay: 0.5 }}
              >
                <IoSparklesOutline />
              </motion.div>
            </>
          )}

          <h1 className="font-game font-extrabold text-5xl sm:text-7xl md:text-8xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-400 drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]">
            What Are We Doing <span className="inline-block text-rose-500 animate-pulse">❤️</span>
          </h1>
        </motion.div>

        <p className="text-slate-300 font-medium text-lg mt-4 max-w-md mx-auto">
          Can’t decide? Let the game handle it 😄
        </p>
      </div>

      {/* Game Cards Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl my-6"
      >
        {/* Game 1: Pick Activity */}
        <motion.div variants={itemVariants} className="h-full">
          <GlassCard
            interactive={true}
            onClick={() => navigateTo('pick-activity')}
            className="p-6 flex flex-col items-center justify-between text-center h-[420px] group border-pink-500/20"
            glowColor="rgba(236, 72, 153, 0.2)"
          >
            <div className="flex flex-col items-center w-full">
              {/* Illustration */}
              <div className="w-full h-44 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300">
                <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none">
                  {/* Glowing background circle */}
                  <circle cx="50" cy="50" r="38" fill="url(#pinkGlow)" opacity="0.4" />
                  {/* Bowl */}
                  <path d="M 15 50 Q 50 95 85 50 Z" fill="rgba(255, 255, 255, 0.1)" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="3" />
                  <path d="M 22 55 Q 50 85 78 55 Z" fill="rgba(255, 255, 255, 0.05)" />
                  {/* Rim */}
                  <ellipse cx="50" cy="50" rx="35" ry="5" fill="rgba(255, 255, 255, 0.2)" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="1.5" />

                  {/* Mini papers floating inside */}
                  <g className="animate-float">
                    <rect x="35" y="55" width="16" height="8" rx="2" transform="rotate(-15 35 55)" fill="#ec4899" opacity="0.9" />
                    <rect x="52" y="60" width="14" height="7" rx="2" transform="rotate(25 52 60)" fill="#8b5cf6" opacity="0.9" />
                    <rect x="42" y="68" width="15" height="8" rx="2" transform="rotate(5 42 68)" fill="#3b82f6" opacity="0.9" />
                  </g>

                  {/* Gradients */}
                  <defs>
                    <radialGradient id="pinkGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>
              <h2 className="font-game font-extrabold text-2xl text-pink-400 group-hover:text-glow-pink transition-all">
                🎲 Pick an Activity
              </h2>
              <p className="text-sm text-slate-400 mt-2 px-2">
                Write down your options, shake the magic glass bowl, and see which activity jumps out!
              </p>
            </div>
            <AnimatedButton variant="ghost" className="w-full mt-4 bg-pink-500/10 hover:bg-pink-500/25 border-pink-500/20 text-pink-300">
              Launch Game
            </AnimatedButton>
          </GlassCard>
        </motion.div>

        {/* Game 2: Who Chooses? */}
        <motion.div variants={itemVariants} className="h-full">
          <GlassCard
            interactive={true}
            onClick={() => navigateTo('who-chooses')}
            className="p-6 flex flex-col items-center justify-between text-center h-[420px] group border-purple-500/20"
            glowColor="rgba(139, 92, 246, 0.2)"
          >
            <div className="flex flex-col items-center w-full">
              {/* Illustration */}
              <div className="w-full h-44 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300">
                <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none">
                  {/* Glowing background circle */}
                  <circle cx="50" cy="50" r="38" fill="url(#purpleGlow)" opacity="0.4" />

                  {/* Clashing Swords */}
                  <g className="animate-float">
                    {/* Pink Sword */}
                    <path d="M 25 75 L 65 35 M 65 35 L 70 40 M 25 75 L 20 70 M 23 73 L 18 78" stroke="#ec4899" strokeWidth="4" strokeLinecap="round" />
                    <rect x="22" y="70" width="8" height="2" transform="rotate(-45 22 70)" fill="#ffffff" />

                    {/* Blue Sword */}
                    <path d="M 75 75 L 35 35 M 35 35 L 30 40 M 75 75 L 80 70 M 77 73 L 82 78" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
                    <rect x="70" y="70" width="8" height="2" transform="rotate(45 70 70)" fill="#ffffff" />
                  </g>

                  {/* Clash Spark */}
                  <path d="M 50 30 L 50 46 M 50 38 L 42 38 M 50 38 L 58 38 M 44 32 L 56 44" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" className="animate-pulse" />

                  <defs>
                    <radialGradient id="purpleGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>
              <h2 className="font-game font-extrabold text-2xl text-purple-400 group-hover:text-glow-purple transition-all">
                ⚔️ Who Chooses?
              </h2>
              <p className="text-sm text-slate-400 mt-2 px-2">
                Fight it out! Run a cryptographic mini-game (Stick Fight, Race, RPS) to pick who gets to decide.
              </p>
            </div>
            <AnimatedButton variant="ghost" className="w-full mt-4 bg-purple-500/10 hover:bg-purple-500/25 border-purple-500/20 text-purple-300">
              Launch Game
            </AnimatedButton>
          </GlassCard>
        </motion.div>

        {/* Game 3: Spin Wheel */}
        <motion.div variants={itemVariants} className="h-full">
          <GlassCard
            interactive={true}
            onClick={() => navigateTo('spin-wheel')}
            className="p-6 flex flex-col items-center justify-between text-center h-[420px] group border-cyan-500/20"
            glowColor="rgba(6, 182, 212, 0.2)"
          >
            <div className="flex flex-col items-center w-full">
              {/* Illustration */}
              <div className="w-full h-44 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300">
                <svg className="w-36 h-36 animate-spin-slow" viewBox="0 0 100 100" fill="none">
                  {/* Glowing background circle */}
                  <circle cx="50" cy="50" r="38" fill="url(#cyanGlow)" opacity="0.4" />

                  {/* Spin wheel */}
                  <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="3" />

                  {/* Alternating color slices */}
                  <path d="M 50 50 L 50 18 A 32 32 0 0 1 82 50 Z" fill="#ec4899" opacity="0.8" />
                  <path d="M 50 50 L 82 50 A 32 32 0 0 1 50 82 Z" fill="#8b5cf6" opacity="0.8" />
                  <path d="M 50 50 L 50 82 A 32 32 0 0 1 18 50 Z" fill="#3b82f6" opacity="0.8" />
                  <path d="M 50 50 L 18 50 A 32 32 0 0 1 50 18 Z" fill="#ffffff" opacity="0.8" />

                  {/* Center pin */}
                  <circle cx="50" cy="50" r="5" fill="#0f0a23" stroke="#ffffff" strokeWidth="2" />

                  <defs>
                    <radialGradient id="cyanGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>
              <h2 className="font-game font-extrabold text-2xl text-cyan-400 group-hover:text-glow-cyan transition-all">
                🎡 Spin Wheel
              </h2>
              <p className="text-sm text-slate-400 mt-2 px-2">
                Spin the magical custom-colored wheel of fortune. Includes physical click sound markers.
              </p>
            </div>
            <AnimatedButton variant="ghost" className="w-full mt-4 bg-cyan-500/10 hover:bg-cyan-500/25 border-cyan-500/20 text-cyan-300">
              Launch Game
            </AnimatedButton>
          </GlassCard>
        </motion.div>
      </motion.div>

      {/* Footer / Credits */}
      <div className="w-full text-center py-6 text-xs text-slate-500 font-medium tracking-wide">
        chill vibes only
      </div>
    </div>
  );
};
