import React, { useRef, useState } from 'react';
import { useGame } from '../context/GameContext';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string; // e.g. "rgba(139, 92, 246, 0.3)"
  onClick?: () => void;
  interactive?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  glowColor = 'rgba(236, 72, 153, 0.15)', // Default pink glow
  onClick,
  interactive = false,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { animationsEnabled } = useGame();
  
  const [transformStyle, setTransformStyle] = useState<string>('');
  const [glareStyle, setGlareStyle] = useState<React.CSSProperties>({ display: 'none' });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !animationsEnabled || !cardRef.current) return;
    
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    
    // Mouse position relative to the card
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Normalization (-0.5 to 0.5)
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    
    // Maximum tilt angles (degrees)
    const maxTilt = 10;
    const rotateX = -py * maxTilt;
    const rotateY = px * maxTilt;
    
    setTransformStyle(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
    
    // Glare position styling
    setGlareStyle({
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      background: `radial-gradient(circle 200px at ${x}px ${y}px, rgba(255, 255, 255, 0.15), transparent)`,
      zIndex: 2,
    });
  };

  const handleMouseLeave = () => {
    if (!interactive || !animationsEnabled) return;
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlareStyle({ display: 'none' });
  };

  const containerStyle: React.CSSProperties = {
    transform: transformStyle,
    transition: animationsEnabled ? 'transform 0.15s ease-out, box-shadow 0.15s ease-out' : 'none',
    boxShadow: interactive
      ? `0 15px 35px -5px rgba(0, 0, 0, 0.3), 0 0 25px 0 ${glowColor}`
      : `0 10px 30px -10px rgba(0, 0, 0, 0.4)`,
  };

  return (
    <div
      ref={cardRef}
      style={containerStyle}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`
        relative bg-slate-950/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden
        ${interactive ? 'cursor-pointer hover:border-white/20' : ''}
        ${className}
      `}
    >
      {/* Glare Overlay */}
      {interactive && animationsEnabled && <div style={glareStyle} />}
      
      {/* Inner Neon glow border (subtle) */}
      <div className="absolute inset-0 border border-transparent rounded-3xl pointer-events-none bg-[linear-gradient(to_bottom_right,rgba(255,255,255,0.05),transparent)] z-0" />
      
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};
