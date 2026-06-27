import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { useSecureRandom } from '../hooks/useSecureRandom';
import { useSound } from '../hooks/useSound';
import { GlassCard } from '../components/GlassCard';
import { AnimatedButton } from '../components/AnimatedButton';
import { Avatar } from '../components/Avatar';
import type { GenderType } from '../components/Avatar';
import { ResultScreen } from '../components/ResultScreen';
import { 
  IoChevronBackOutline, 
  IoPlayOutline, 
  IoMaleOutline, 
  IoFemaleOutline, 
  IoAccessibilityOutline,
  IoAddOutline,
  IoTrashOutline
} from 'react-icons/io5';

// Import mini-games
import { LuckyPicker } from '../components/games/LuckyPicker';
import { CarRace } from '../components/games/CarRace';
import { CoinFlip } from '../components/games/CoinFlip';
import { RunningRace } from '../components/games/RunningRace';
import { BoxFight } from '../components/games/BoxFight';
import { DanceBattle } from '../components/games/DanceBattle';

type MiniGameType = 'picker' | 'coin' | 'race' | 'carrace' | 'boxfight' | 'dance';

const miniGamesList: { id: MiniGameType; label: string; icon: string }[] = [
  { id: 'boxfight', label: 'Box Fight 🥊', icon: '🥊' },
  { id: 'race', label: 'Running Race Sprint 🏁', icon: '🏁' },
  { id: 'carrace', label: 'Neon Highway Car Race 🏎️', icon: '🏎️' },
  { id: 'picker', label: 'Lucky Picker 🎁', icon: '🎁' },
  { id: 'coin', label: 'Coin / Dice Flip 🪙', icon: '🎲' },
  { id: 'dance', label: 'Dance Battle Arena 🪩', icon: '🪩' },
];

export const WhoChoosesGame: React.FC = () => {
  const { navigateTo } = useGame();
  const { getRandomInt, getRandomItem } = useSecureRandom();
  const { playClick, playTick, playWhoosh } = useSound();

  // Players list state (2 to 7 players)
  const [players, setPlayers] = useState<{ id: number; name: string; gender: GenderType }[]>([
    { id: 1, name: 'Player 1', gender: 'male' },
    { id: 2, name: 'Player 2', gender: 'female' },
  ]);

  // Game runner state
  const [gameState, setGameState] = useState<'setup' | 'selecting-game' | 'playing' | 'finished'>('setup');
  const [selectedGame, setSelectedGame] = useState<MiniGameType>('picker');
  
  // Game cycling indicator
  const [cycleIndex, setCycleIndex] = useState<number>(0);
  const [winnerIndex, setWinnerIndex] = useState<number>(0);
  const [showResult, setShowResult] = useState<boolean>(false);

  // Player configuration handlers
  const handleAddPlayer = () => {
    if (players.length >= 7) return;
    playClick();
    
    const nextId = players.length > 0 ? Math.max(...players.map(p => p.id)) + 1 : 1;
    const defaultGenders: GenderType[] = ['male', 'female', 'neutral'];
    const nextGender = defaultGenders[players.length % defaultGenders.length];
    
    setPlayers([
      ...players,
      { id: nextId, name: `Player ${players.length + 1}`, gender: nextGender }
    ]);
  };

  const handleRemovePlayer = (id: number) => {
    if (players.length <= 2) return;
    playClick();
    setPlayers(players.filter(p => p.id !== id));
  };

  const handleNameChange = (id: number, name: string) => {
    setPlayers(players.map(p => p.id === id ? { ...p, name: name.slice(0, 15) } : p));
  };

  const handleGenderSelect = (id: number, gender: GenderType) => {
    playClick();
    setPlayers(players.map(p => p.id === id ? { ...p, gender } : p));
  };

  const handleStartBattle = () => {
    if (players.length < 2) return;
    
    // Trim names or use default fallback
    const cleanedPlayers = players.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Player ${idx + 1}`
    }));
    setPlayers(cleanedPlayers);

    playClick();
    setGameState('selecting-game');

    // 1. Pre-select game and winner index using secure random values
    const chosenGameItem = getRandomItem(miniGamesList);
    const chosenWinnerIdx = getRandomInt(0, cleanedPlayers.length - 1);

    setWinnerIndex(chosenWinnerIdx);

    // 2. Animate game selector (slot-machine cycle)
    let cycleCount = 0;
    const maxCycles = 15;
    const intervalTime = 120; // ms

    const runCycling = (count: number) => {
      setTimeout(() => {
        setCycleIndex((prev) => (prev + 1) % miniGamesList.length);
        playTick();

        if (count < maxCycles) {
          runCycling(count + 1);
        } else {
          // Slow down select animation at end
          setTimeout(() => {
            setSelectedGame(chosenGameItem.id);
            // Index of chosen game
            const idx = miniGamesList.findIndex((g) => g.id === chosenGameItem.id);
            setCycleIndex(idx);
            playWhoosh();

            // Hold on result for 1.2 seconds, then launch game
            setTimeout(() => {
              setGameState('playing');
            }, 1200);
          }, 350);
        }
      }, intervalTime + count * 15); // Deceleration delay
    };

    runCycling(cycleCount);
  };

  const handleGameFinished = () => {
    setGameState('finished');
    setShowResult(true);
  };

  const handleReplay = () => {
    setGameState('setup');
    setShowResult(false);
    playClick();
  };

  const activeWinner = players[winnerIndex] || players[0];

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-between p-6 z-10 max-w-6xl mx-auto w-full">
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

      {/* Main Body */}
      <div className="w-full my-auto flex flex-col items-center">
        {gameState === 'setup' && (
          <GlassCard 
            className="w-full max-w-5xl p-6 border-purple-500/10"
            glowColor="rgba(139, 92, 246, 0.15)"
          >
            {/* Header Title with Add Player Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-6 mb-6">
              <div className="text-center sm:text-left">
                <h1 className="font-game font-extrabold text-3xl sm:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 tracking-wide">
                  Who Chooses? ⚔️
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Add up to 7 players. Secure randomness decides who picks the activity.
                </p>
              </div>

              {/* Add player action button */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-slate-400 select-none">
                  Players: {players.length} / 7
                </span>
                <AnimatedButton
                  variant="secondary"
                  onClick={handleAddPlayer}
                  disabled={players.length >= 7}
                  className="py-2.5 px-4 text-xs font-extrabold border-purple-500/20 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <IoAddOutline className="w-5 h-5" />
                  <span>Add Player</span>
                </AnimatedButton>
              </div>
            </div>

            {/* Players dynamic lists grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
              {players.map((p, index) => (
                <div 
                  key={p.id} 
                  className="flex flex-col items-center gap-3 bg-slate-950/20 border border-white/5 p-4 rounded-2xl relative group hover:border-purple-500/20 transition-all"
                >
                  {/* Delete button (if > 2 players) */}
                  {players.length > 2 && (
                    <button
                      onClick={() => handleRemovePlayer(p.id)}
                      className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Remove player"
                    >
                      <IoTrashOutline className="w-4 h-4" />
                    </button>
                  )}

                  {/* Avatar */}
                  <Avatar name={p.name} gender={p.gender} size="md" />

                  {/* Inputs */}
                  <div className="w-full space-y-2.5">
                    <div>
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) => handleNameChange(p.id, e.target.value)}
                        placeholder={`Player ${index + 1}`}
                        className="w-full text-center bg-slate-950/60 border border-white/10 rounded-xl px-3 py-1.5 font-bold text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500/50 text-xs"
                      />
                    </div>
                    <div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleGenderSelect(p.id, 'male')}
                          className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center gap-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                            p.gender === 'male' 
                              ? 'bg-blue-500/20 border-blue-400 text-blue-300' 
                              : 'bg-slate-950/40 border-white/5 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <IoMaleOutline className="w-3.5 h-3.5" />
                          <span>Boy</span>
                        </button>
                        <button
                          onClick={() => handleGenderSelect(p.id, 'female')}
                          className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center gap-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                            p.gender === 'female' 
                              ? 'bg-pink-500/20 border-pink-400 text-pink-300' 
                              : 'bg-slate-950/40 border-white/5 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <IoFemaleOutline className="w-3.5 h-3.5" />
                          <span>Girl</span>
                        </button>
                        <button
                          onClick={() => handleGenderSelect(p.id, 'neutral')}
                          className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center gap-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                            p.gender === 'neutral' 
                              ? 'bg-purple-500/20 border-purple-400 text-purple-300' 
                              : 'bg-slate-950/40 border-white/5 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <IoAccessibilityOutline className="w-3.5 h-3.5" />
                          <span>Cat</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Launch button */}
            <AnimatedButton
              variant="primary"
              onClick={handleStartBattle}
              className="w-full py-4 text-lg font-bold bg-gradient-to-r from-purple-500 via-indigo-600 to-blue-600 shadow-purple-500/20"
            >
              <IoPlayOutline className="w-6 h-6 animate-pulse" />
              <span>Select Mini-Game & Start Battle!</span>
            </AnimatedButton>
          </GlassCard>
        )}

        {/* Slot Machine Selector Phase */}
        {gameState === 'selecting-game' && (
          <GlassCard className="w-full max-w-md p-8 border-purple-500/20 text-center" glowColor="rgba(139, 92, 246, 0.25)">
            <h2 className="text-[10px] uppercase font-bold tracking-widest text-purple-400 mb-6 select-none animate-pulse">
              Selecting Battle Ground...
            </h2>
            
            {/* Rapidly cycling carousel panel */}
            <div className="h-28 bg-slate-950/60 border border-white/5 rounded-2xl overflow-hidden flex flex-col justify-center items-center relative select-none">
              {/* Vertical light stripes */}
              <div className="absolute inset-y-0 left-4 w-0.5 bg-purple-500/30" />
              <div className="absolute inset-y-0 right-4 w-0.5 bg-purple-500/30" />
              
              <div className="text-4xl mb-1 select-none">
                {miniGamesList[cycleIndex].icon}
              </div>
              <h3 className="font-game font-extrabold text-2xl text-slate-100">
                {miniGamesList[cycleIndex].label}
              </h3>
            </div>
            
            <div className="mt-6 flex justify-center gap-1.5">
              {miniGamesList.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    idx === cycleIndex ? 'bg-purple-400' : 'bg-slate-800'
                  }`} 
                />
              ))}
            </div>
          </GlassCard>
        )}

        {/* Running Active Mini Game */}
        {gameState === 'playing' && (
          <GlassCard className="w-full max-w-2xl p-4 border-slate-700/30 flex justify-center" glowColor="rgba(59, 130, 246, 0.15)">
            {selectedGame === 'picker' && (
              <LuckyPicker
                players={players}
                winnerIndex={winnerIndex}
                onFinished={handleGameFinished}
              />
            )}
            {selectedGame === 'carrace' && (
              <CarRace
                players={players}
                winnerIndex={winnerIndex}
                onFinished={handleGameFinished}
              />
            )}
            {selectedGame === 'coin' && (
              <CoinFlip
                players={players}
                winnerIndex={winnerIndex}
                onFinished={handleGameFinished}
              />
            )}
            {selectedGame === 'race' && (
              <RunningRace
                players={players}
                winnerIndex={winnerIndex}
                onFinished={handleGameFinished}
              />
            )}
            {selectedGame === 'boxfight' && (
              <BoxFight
                players={players}
                winnerIndex={winnerIndex}
                onFinished={handleGameFinished}
              />
            )}
            {selectedGame === 'dance' && (
              <DanceBattle
                players={players}
                winnerIndex={winnerIndex}
                onFinished={handleGameFinished}
              />
            )}
          </GlassCard>
        )}
      </div>

      {/* Spacing Footer */}
      <div className="h-10" />

      {/* Result announcement */}
      <ResultScreen
        isOpen={showResult}
        title={`${activeWinner.name} Wins!`}
        subtitle={`${activeWinner.name} gets to decide the activity! 🎉`}
        onClose={() => navigateTo('home')}
        onRetry={handleReplay}
        retryLabel="Rematch Battle"
      >
        {/* Avatars Winner Display */}
        <div className="flex flex-col items-center bg-slate-950/20 border border-white/5 px-8 py-5 rounded-3xl min-w-[200px]">
          <Avatar
            name={activeWinner.name}
            gender={activeWinner.gender}
            size="lg"
            state="winner"
          />
        </div>
      </ResultScreen>
    </div>
  );
};
