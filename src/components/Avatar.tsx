import React from 'react';
import { motion } from 'framer-motion';

export type GenderType = 'male' | 'female' | 'neutral';

interface AvatarProps {
  gender: GenderType;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  state?: 'idle' | 'fighting' | 'dancing' | 'winner' | 'loser' | 'running';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  gender,
  name,
  size = 'md',
  state = 'idle',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-32 h-32',
    xl: 'w-44 h-44',
  };

  // Avatar colors based on gender
  const bgGradient = {
    male: 'from-blue-400 to-indigo-600 border-blue-300',
    female: 'from-pink-400 to-rose-600 border-pink-300',
    neutral: 'from-purple-400 to-fuchsia-600 border-purple-300',
  };

  // Render SVG details depending on gender selection
  const renderSVGDetails = () => {
    switch (gender) {
      case 'male':
        return (
          <>
            {/* Blue hair/cap */}
            <path d="M 15 45 C 15 20, 85 20, 85 45 C 80 30, 20 30, 15 45" fill="#1e40af" />
            <path d="M 25 35 Q 50 15 75 35 Q 50 25 25 35" fill="#3b82f6" />
            {/* Cute eyes */}
            {state === 'loser' ? (
              <>
                <path d="M 32 45 L 42 55 M 42 45 L 32 55" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                <path d="M 58 45 L 68 55 M 68 45 L 58 55" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="38" cy="50" r="5" fill="#1e293b" />
                <circle cx="36" cy="48" r="1.5" fill="#ffffff" />
                <circle cx="62" cy="50" r="5" fill="#1e293b" />
                <circle cx="60" cy="48" r="1.5" fill="#ffffff" />
              </>
            )}
            {/* Cheeks */}
            <circle cx="30" cy="56" r="4" fill="#fb7185" opacity="0.5" />
            <circle cx="70" cy="56" r="4" fill="#fb7185" opacity="0.5" />
            {/* Smile / Mouth */}
            {state === 'loser' ? (
              <path d="M 44 68 Q 50 62 56 68" stroke="#1e293b" strokeWidth="3" fill="none" strokeLinecap="round" />
            ) : state === 'fighting' ? (
              <path d="M 45 64 L 55 64" stroke="#1e293b" strokeWidth="3" fill="none" strokeLinecap="round" />
            ) : (
              <path d="M 42 60 Q 50 72 58 60" stroke="#1e293b" strokeWidth="3" fill="#ffffff" strokeLinecap="round" />
            )}
          </>
        );
      case 'female':
        return (
          <>
            {/* Hair Back */}
            <path d="M 12 50 C 5 75, 95 75, 88 50 C 95 30, 5 30, 12 50" fill="#db2777" />
            {/* Cute pink hair clips/bow */}
            <path d="M 25 30 Q 30 20 35 30 Z" fill="#f43f5e" />
            <circle cx="30" cy="28" r="3" fill="#ffffff" />
            {/* Eyes */}
            {state === 'loser' ? (
              <>
                <path d="M 32 45 L 42 55 M 42 45 L 32 55" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                <path d="M 58 45 L 68 55 M 68 45 L 58 55" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="38" cy="50" r="5" fill="#1e293b" />
                <circle cx="36" cy="48" r="1.5" fill="#ffffff" />
                <circle cx="62" cy="50" r="5" fill="#1e293b" />
                <circle cx="60" cy="48" r="1.5" fill="#ffffff" />
                {/* Eyelashes */}
                <path d="M 34 43 Q 38 41 40 44" stroke="#1e293b" strokeWidth="2.5" fill="none" />
                <path d="M 66 43 Q 62 41 60 44" stroke="#1e293b" strokeWidth="2.5" fill="none" />
              </>
            )}
            {/* Cheeks */}
            <circle cx="28" cy="56" r="5" fill="#fda4af" opacity="0.8" />
            <circle cx="72" cy="56" r="5" fill="#fda4af" opacity="0.8" />
            {/* Smile */}
            {state === 'loser' ? (
              <path d="M 44 68 Q 50 62 56 68" stroke="#1e293b" strokeWidth="3" fill="none" strokeLinecap="round" />
            ) : state === 'fighting' ? (
              <path d="M 45 64 Q 50 60 55 64" stroke="#1e293b" strokeWidth="3" fill="none" strokeLinecap="round" />
            ) : (
              <path d="M 44 60 Q 50 70 56 60" stroke="#1e293b" strokeWidth="3" fill="#ffffff" strokeLinecap="round" />
            )}
          </>
        );
      case 'neutral':
      default:
        return (
          <>
            {/* Cat Ears / Hoodie Details */}
            <path d="M 20 30 L 32 10 L 40 26 Z" fill="#7c3aed" />
            <path d="M 80 30 L 68 10 L 60 26 Z" fill="#7c3aed" />
            <path d="M 23 27 L 31 14 L 37 24 Z" fill="#f472b6" />
            <path d="M 77 27 L 69 14 L 63 24 Z" fill="#f472b6" />
            {/* Eyes */}
            {state === 'loser' ? (
              <>
                <path d="M 32 45 L 42 55 M 42 45 L 32 55" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                <path d="M 58 45 L 68 55 M 68 45 L 58 55" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
              </>
            ) : (
              <>
                {/* Curved happy winking eyes or round eyes */}
                <circle cx="38" cy="50" r="5" fill="#1e293b" />
                <circle cx="36" cy="48" r="1.5" fill="#ffffff" />
                <circle cx="62" cy="50" r="5" fill="#1e293b" />
                <circle cx="60" cy="48" r="1.5" fill="#ffffff" />
              </>
            )}
            {/* Cheeks */}
            <circle cx="30" cy="57" r="4.5" fill="#f472b6" opacity="0.6" />
            <circle cx="70" cy="57" r="4.5" fill="#f472b6" opacity="0.6" />
            {/* Cat Mouth (3 shape) */}
            {state === 'loser' ? (
              <path d="M 44 68 Q 50 62 56 68" stroke="#1e293b" strokeWidth="3" fill="none" strokeLinecap="round" />
            ) : (
              <path d="M 42 62 Q 46 66 50 62 Q 54 66 58 62" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            )}
          </>
        );
    }
  };

  // Define animations based on state using framer-motion
  const getMotionAnimation = () => {
    switch (state) {
      case 'fighting':
        return {
          x: [0, -10, 10, -5, 5, 0],
          y: [0, -2, 2, -1, 1, 0],
          transition: { repeat: Infinity, duration: 0.35 }
        };
      case 'dancing':
        return {
          y: [0, -15, 0],
          rotate: [0, -8, 8, -8, 0],
          scale: [1, 1.05, 0.95, 1],
          transition: { repeat: Infinity, duration: 0.8, ease: 'easeInOut' as any }
        };
      case 'running':
        return {
          skewX: [-10, 10, -10],
          rotate: [2, -2, 2],
          y: [0, -6, 0],
          transition: { repeat: Infinity, duration: 0.25, ease: 'linear' as any }
        };
      case 'winner':
        return {
          y: [0, -30, 0, -20, 0],
          scale: [1, 1.1, 1, 1.05, 1],
          transition: { repeat: Infinity, repeatDelay: 1, duration: 1.2, ease: 'easeInOut' as any }
        };
      case 'loser':
        return {
          rotate: [0, 12, 10, 12],
          y: [0, 8, 8],
          transition: { duration: 0.5, ease: 'easeOut' as any }
        };
      case 'idle':
      default:
        return {
          y: [0, -4, 0],
          transition: { repeat: Infinity, duration: 2.5, ease: 'easeInOut' as any }
        };
    }
  };

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* Golden crown for winner */}
      {state === 'winner' && (
        <motion.div
          className="absolute -top-12 z-20 text-yellow-400 filter drop-shadow-[0_4px_6px_rgba(250,204,21,0.5)]"
          initial={{ y: -20, opacity: 0, scale: 0.5 }}
          animate={{ y: 0, opacity: 1, scale: 1, rotate: [0, -5, 5, 0] }}
          transition={{ type: 'spring', stiffness: 300, damping: 10, repeat: Infinity, repeatDelay: 2 }}
        >
          <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M5 16L3 5L8.5 10L12 3L15.5 10L21 5L19 16H5ZM19 19C19 19.55 18.55 20 18 20H6C5.45 20 5 19.55 5 19V18H19V19Z" />
          </svg>
        </motion.div>
      )}

      {/* Knocked out spirals */}
      {state === 'loser' && (
        <motion.div
          className="absolute -top-7 z-20 text-indigo-300"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
        >
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12" strokeDasharray="3 3" />
            <path d="M12 7C9.24 7 7 9.24 7 12C7 14.76 9.24 17 12 17" strokeDasharray="2 2" />
          </svg>
        </motion.div>
      )}

      {/* Main Avatar Circle */}
      <motion.div
        className={`
          relative rounded-full border-4 shadow-xl overflow-hidden bg-gradient-to-br
          ${sizeClasses[size]} ${bgGradient[gender]}
        `}
        animate={getMotionAnimation()}
      >
        <svg className="w-full h-full" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          {/* Default base head */}
          <circle cx="50" cy="55" r="38" fill="#ffedd5" />
          
          {/* Details */}
          {renderSVGDetails()}
        </svg>
      </motion.div>

      {/* Name Label */}
      <span className="mt-2 px-3 py-1 font-game font-bold text-sm tracking-wide bg-slate-900/60 border border-white/10 rounded-full shadow text-indigo-100 max-w-[120px] truncate text-center">
        {name}
      </span>
    </div>
  );
};
