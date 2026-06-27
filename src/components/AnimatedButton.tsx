import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';

interface AnimatedButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost';
  className?: string;
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  children,
  variant = 'primary',
  className = '',
  onClick,
  ...props
}) => {
  const { animationsEnabled } = useGame();
  const { playClick } = useSound();

  const baseStyles = 'relative px-6 py-3 rounded-2xl font-bold tracking-wide transition-all duration-200 outline-none flex items-center justify-center gap-2 overflow-hidden shadow-lg select-none';
  
  const variants = {
    primary: 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 hover:from-pink-400 hover:to-indigo-500 text-white shadow-purple-500/20 border border-purple-400/30 hover:shadow-purple-500/40 hover:shadow-xl',
    secondary: 'bg-indigo-950/60 backdrop-blur-md border border-indigo-400/30 hover:bg-indigo-900/80 text-indigo-200 shadow-indigo-500/10 hover:shadow-indigo-500/30',
    accent: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/20 border border-cyan-400/30 hover:shadow-cyan-500/40',
    danger: 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white shadow-red-500/20 border border-rose-400/30 hover:shadow-red-500/40',
    ghost: 'bg-transparent text-slate-300 hover:text-white hover:bg-white/10 shadow-none border border-transparent',
  };

  const combinedClassName = `${baseStyles} ${variants[variant]} ${className}`;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    playClick();
    if (onClick) {
      onClick(e);
    }
  };

  if (!animationsEnabled) {
    return (
      <button className={combinedClassName} onClick={handleClick} {...props}>
        {children}
      </button>
    );
  }

  return (
    <motion.button
      className={combinedClassName}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      onClick={handleClick}
      {...props}
    >
      {/* Inner sheen hover effect */}
      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/0 via-white/10 to-white/0 transform -translate-x-full hover:animate-[sheen_1s_ease]" />
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  );
};
