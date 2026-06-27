import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { useSecureRandom } from '../hooks/useSecureRandom';
import { useSound } from '../hooks/useSound';
import { GlassCard } from '../components/GlassCard';
import { AnimatedButton } from '../components/AnimatedButton';
import { Wheel } from '../components/Wheel';
import { ResultScreen } from '../components/ResultScreen';
import { 
  IoAddOutline, 
  IoTrashOutline, 
  IoPlayOutline, 
  IoChevronBackOutline
} from 'react-icons/io5';

export const SpinWheelGame: React.FC = () => {
  const { navigateTo } = useGame();
  const { getRandomInt } = useSecureRandom();
  const { playClick, playWhoosh } = useSound();

  // List of custom activities for the wheel slices
  const [activities, setActivities] = useState<string[]>([
    'Restaurant 🍽️',
    'Cinéma 🍿',
    'Bowling 🎳',
    'Netflix & Chill 📺',
    'Patinoire ⛸️',
    'Escape Game 🧩',
  ]);
  const [newActivity, setNewActivity] = useState<string>('');

  // Spinning states
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winnerIndex, setWinnerIndex] = useState<number>(-1);
  const [showResult, setShowResult] = useState<boolean>(false);

  // Input actions
  const handleAddActivity = () => {
    if (!newActivity.trim()) return;
    setActivities([...activities, newActivity.trim()]);
    setNewActivity('');
    playClick();
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddActivity();
    }
  };

  const handleRemoveActivity = (index: number) => {
    if (activities.length <= 3) return; // Keep at least 3 activities for a good wheel spin
    setActivities(activities.filter((_, i) => i !== index));
    playClick();
  };

  const handleSpinStart = () => {
    if (isSpinning) return;
    
    // Choose winner index cryptographically
    const index = getRandomInt(0, activities.length - 1);
    setWinnerIndex(index);
    setIsSpinning(true);
    setShowResult(false);
    playWhoosh();
  };

  const handleSpinFinished = () => {
    setIsSpinning(false);
    setShowResult(true);
  };

  const handleReplay = () => {
    setIsSpinning(false);
    setShowResult(false);
    setWinnerIndex(-1);
    playClick();
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-between p-6 z-10 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="w-full flex items-center justify-start py-4">
        <AnimatedButton 
          variant="ghost" 
          onClick={() => navigateTo('home')}
          className="px-4 py-2 text-sm"
        >
          <IoChevronBackOutline className="w-5 h-5" />
          <span>Back to Lobby</span>
        </AnimatedButton>
      </div>

      {/* Main Wheel Container */}
      <div className="w-full my-auto flex flex-col md:flex-row gap-8 items-center justify-center">
        {/* Left Input Configuration Column */}
        <div className="w-full md:w-5/12 max-w-md">
          <GlassCard 
            className="p-6 border-cyan-500/10 h-full"
            glowColor="rgba(6, 182, 212, 0.15)"
          >
            <div className="mb-6">
              <h1 className="font-game font-extrabold text-3xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 tracking-wide">
                Spin Wheel 🎡
              </h1>
              <p className="text-xs text-slate-400 mt-2">
                Configure your wheel slices. Clicking spin triggers mechanical ticker sounds.
              </p>
            </div>

            {/* Input Row */}
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ex: Arcade Game 🕹️"
                maxLength={20}
                disabled={isSpinning}
                className="flex-1 bg-slate-950/60 border border-white/10 rounded-2xl px-3 py-2.5 font-semibold text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 text-sm disabled:opacity-40 transition-colors"
              />
              <AnimatedButton
                variant="accent"
                onClick={handleAddActivity}
                disabled={isSpinning}
                className="px-3 py-2.5 disabled:opacity-40"
              >
                <IoAddOutline className="w-5 h-5" />
              </AnimatedButton>
            </div>

            {/* Activities slice list */}
            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1 mb-5">
              {activities.map((activity, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between bg-slate-900/30 border border-white/5 rounded-xl px-3.5 py-2.5 group hover:border-cyan-500/25 transition-all text-xs"
                >
                  <span className="font-semibold text-slate-200 truncate max-w-[80%]">
                    {activity}
                  </span>
                  
                  {activities.length > 3 && (
                    <button
                      onClick={() => handleRemoveActivity(index)}
                      disabled={isSpinning}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 transition-colors cursor-pointer"
                      title="Remove activity"
                    >
                      <IoTrashOutline className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* SPIN Trigger Button */}
            <AnimatedButton
              variant="accent"
              onClick={handleSpinStart}
              disabled={isSpinning || activities.length < 3}
              className="w-full py-3.5 text-md font-bold shadow-cyan-500/20 disabled:opacity-40 disabled:pointer-events-none"
            >
              <IoPlayOutline className="w-5 h-5" />
              <span>SPIN WHEEL</span>
            </AnimatedButton>
          </GlassCard>
        </div>

        {/* Right Wheel Draw Column */}
        <div className="w-full md:w-7/12 flex flex-col items-center justify-center gap-4">
          <Wheel
            activities={activities}
            winnerIndex={winnerIndex}
            isSpinning={isSpinning}
            onSpinFinished={handleSpinFinished}
          />
          
          {isSpinning && (
            <span className="text-xs font-bold text-cyan-400 animate-pulse mt-2 select-none tracking-widest uppercase">
              Spinning... 🌀
            </span>
          )}
        </div>
      </div>

      {/* Spacing Footer */}
      <div className="h-10" />

      {/* Result Display Component */}
      <ResultScreen
        isOpen={showResult}
        title={winnerIndex >= 0 ? activities[winnerIndex] : ''}
        subtitle="The needle has aligned! That is your chosen activity."
        onClose={() => navigateTo('home')}
        onRetry={handleReplay}
        retryLabel="Spin Again"
      />
    </div>
  );
};
