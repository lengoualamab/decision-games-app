import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { useSecureRandom } from '../hooks/useSecureRandom';
import { useSound } from '../hooks/useSound';
import { GlassCard } from '../components/GlassCard';
import { AnimatedButton } from '../components/AnimatedButton';
import { BowlAnimation } from '../components/BowlAnimation';
import { ResultScreen } from '../components/ResultScreen';
import { 
  IoAddOutline, 
  IoTrashOutline, 
  IoPlayOutline, 
  IoChevronBackOutline,
  IoRefreshOutline
} from 'react-icons/io5';

export const PickActivityGame: React.FC = () => {
  const { navigateTo } = useGame();
  const { getRandomInt } = useSecureRandom();
  const { playClick } = useSound();

  // List of initial activities
  const [activities, setActivities] = useState<string[]>([
    'Restaurant 🍽️',
    'Cinéma 🍿',
    'Bowling 🎳',
    'Netflix & Chill 📺',
  ]);
  const [newActivity, setNewActivity] = useState<string>('');
  
  // Game states
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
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
    if (activities.length <= 2) return; // Keep at least 2 activities
    setActivities(activities.filter((_, i) => i !== index));
    playClick();
  };

  const handleStartGame = () => {
    const validActivities = activities.filter(a => a.trim() !== '');
    if (validActivities.length < 2) return;
    
    // Set finalized list without empty items
    setActivities(validActivities);

    // Cryptographically secure selection
    const index = getRandomInt(0, validActivities.length - 1);
    setWinnerIndex(index);
    setIsPlaying(true);
    setShowResult(false);
  };

  const handleAnimationFinished = () => {
    setShowResult(true);
  };

  const handleReplay = () => {
    setIsPlaying(false);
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

      {/* Main Body Card */}
      <div className="w-full my-auto flex flex-col items-center">
        {!isPlaying ? (
          <GlassCard 
            className="w-full max-w-xl p-6 border-pink-500/10"
            glowColor="rgba(236, 72, 153, 0.15)"
          >
            <div className="text-center mb-6">
              <h1 className="font-game font-extrabold text-4xl text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 tracking-wide">
                Pick an Activity 🎲
              </h1>
              <p className="text-sm text-slate-400 mt-2">
                Add activities you both would like to do. We will mix them in the glass bowl and select one fairly.
              </p>
            </div>

            {/* Input Row */}
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ex: Escape Game 🧩"
                maxLength={40}
                className="flex-1 bg-slate-950/60 border border-white/10 rounded-2xl px-4 py-3 font-semibold text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500/50 transition-colors"
              />
              <AnimatedButton
                variant="primary"
                onClick={handleAddActivity}
                className="px-4 py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400"
              >
                <IoAddOutline className="w-6 h-6" />
              </AnimatedButton>
            </div>

            {/* Activity Lists */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 mb-6">
              {activities.map((activity, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between bg-slate-900/40 border border-white/5 rounded-2xl px-4 py-3 group hover:border-pink-500/25 transition-all"
                >
                  <span className="font-semibold text-slate-200 truncate max-w-[80%]">
                    {activity}
                  </span>
                  
                  {activities.length > 2 && (
                    <button
                      onClick={() => handleRemoveActivity(index)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Remove activity"
                    >
                      <IoTrashOutline className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* CTA Play Button */}
            <AnimatedButton
              variant="primary"
              onClick={handleStartGame}
              disabled={activities.length < 2}
              className="w-full py-4 text-lg font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 shadow-pink-500/20 disabled:opacity-50 disabled:pointer-events-none"
            >
              <IoPlayOutline className="w-5 h-5" />
              <span>Shake and Mix!</span>
            </AnimatedButton>
          </GlassCard>
        ) : (
          /* Canvas Animation Phase */
          <div className="w-full flex flex-col items-center gap-6">
            <BowlAnimation
              activities={activities}
              winnerIndex={winnerIndex}
              onAnimationFinished={handleAnimationFinished}
            />

            {/* Cancel Button */}
            <AnimatedButton variant="ghost" onClick={handleReplay} className="text-sm">
              <IoRefreshOutline className="w-4 h-4" />
              <span>Cancel & Edit</span>
            </AnimatedButton>
          </div>
        )}
      </div>

      {/* Spacing footer */}
      <div className="h-10" />

      {/* Result Celebration Overlay */}
      <ResultScreen
        isOpen={showResult}
        title={winnerIndex >= 0 ? activities[winnerIndex] : ''}
        subtitle="The crystal glass bowl has chosen! That's your activity for today."
        onClose={() => navigateTo('home')}
        onRetry={handleReplay}
        retryLabel="Reroll Bowl"
      />
    </div>
  );
};
