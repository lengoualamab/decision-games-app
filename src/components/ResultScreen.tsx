import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';
import { triggerFireworks } from '../utils/confetti';
import { AnimatedButton } from './AnimatedButton';
import { GlassCard } from './GlassCard';

interface ResultScreenProps {
  isOpen: boolean;
  title: string;
  subtitle: string;
  onClose: () => void;
  onRetry?: () => void;
  retryLabel?: string;
  children?: React.ReactNode; // Optional custom graphics/avatars
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  isOpen,
  title,
  subtitle,
  onClose,
  onRetry,
  retryLabel = 'Replay',
  children,
}) => {
  const { animationsEnabled } = useGame();
  const { playWin, playApplause } = useSound();

  useEffect(() => {
    if (isOpen) {
      // Trigger sounds and visual celebration
      playWin();
      setTimeout(() => {
        playApplause();
      }, 300);

      if (animationsEnabled) {
        triggerFireworks(3500);
      }
    }
  }, [isOpen, animationsEnabled]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={animationsEnabled ? { scale: 0.8, y: 50, opacity: 0 } : { opacity: 1 }}
          animate={animationsEnabled ? { scale: 1, y: 0, opacity: 1 } : { opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="w-full max-w-lg my-auto"
        >
          <GlassCard
            className="p-8 text-center border-white/20 relative"
            glowColor="rgba(139, 92, 246, 0.4)"
          >
            {/* Celebration Sparkles */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none rounded-3xl">
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
            </div>


            {/* Big Trophy/Dice Icon */}
            <motion.div
              className="text-7xl mb-4 select-none drop-shadow-[0_10px_15px_rgba(236,72,153,0.3)]"
              initial={animationsEnabled ? { scale: 0, rotate: -30 } : {}}
              animate={animationsEnabled ? { scale: [1, 1.2, 1], rotate: 0 } : {}}
              transition={{ delay: 0.35, duration: 0.6 }}
            >
              🎉
            </motion.div>

            {/* Custom display element (e.g. winner avatars or selected paper graphic) */}
            {children && (
              <div className="flex justify-center items-center my-6 gap-6">
                {children}
              </div>
            )}

            {/* Title */}
            <h1 className="font-game font-extrabold text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-indigo-400 mb-3 tracking-wide leading-tight">
              {title}
            </h1>

            {/* Subtitle */}
            <p className="text-slate-300 font-medium text-lg mb-8 max-w-sm mx-auto">
              {subtitle}
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {onRetry && (
                <AnimatedButton
                  variant="secondary"
                  onClick={onRetry}
                  className="w-full sm:w-auto px-8"
                >
                  {retryLabel}
                </AnimatedButton>
              )}
              <AnimatedButton
                variant="primary"
                onClick={onClose}
                className="w-full sm:w-auto px-8"
              >
                Back to Lobby
              </AnimatedButton>
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
