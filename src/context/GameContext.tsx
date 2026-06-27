import React, { createContext, useContext, useState, useEffect } from 'react';

export type ScreenType = 'home' | 'pick-activity' | 'who-chooses' | 'spin-wheel';

interface GameContextType {
  currentScreen: ScreenType;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  navigateTo: (screen: ScreenType) => void;
  toggleSound: () => void;
  toggleAnimations: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('home');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(true);

  // Load user preferences from localStorage if available
  useEffect(() => {
    const storedSound = localStorage.getItem('cg_sound_enabled');
    const storedAnim = localStorage.getItem('cg_animations_enabled');

    if (storedSound !== null) setSoundEnabled(storedSound === 'true');
    if (storedAnim !== null) setAnimationsEnabled(storedAnim === 'true');
  }, []);

  const navigateTo = (screen: ScreenType) => {
    setCurrentScreen(screen);
    // Smooth scroll to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('cg_sound_enabled', String(next));
      return next;
    });
  };

  const toggleAnimations = () => {
    setAnimationsEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('cg_animations_enabled', String(next));
      return next;
    });
  };

  return (
    <GameContext.Provider
      value={{
        currentScreen,
        soundEnabled,
        animationsEnabled,
        navigateTo,
        toggleSound,
        toggleAnimations,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
