import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { ParticleBackground } from './components/ParticleBackground';
import { Home } from './pages/Home';
import { PickActivityGame } from './pages/PickActivityGame';
import { WhoChoosesGame } from './pages/WhoChoosesGame';
import { SpinWheelGame } from './pages/SpinWheelGame';

const AppContent: React.FC = () => {
  const { currentScreen } = useGame();

  return (
    <>
      {/* Global Particle Background */}
      <ParticleBackground />

      {/* Screen Router */}
      <main className="relative z-10 w-full flex-1 flex flex-col justify-center">
        {currentScreen === 'home' && <Home />}
        {currentScreen === 'pick-activity' && <PickActivityGame />}
        {currentScreen === 'who-chooses' && <WhoChoosesGame />}
        {currentScreen === 'spin-wheel' && <SpinWheelGame />}
      </main>
    </>
  );
};

export default function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}
