import confetti from 'canvas-confetti';

/**
 * Triggers a standard high-density confetti burst from the bottom center.
 */
export const triggerConfettiBurst = () => {
  confetti({
    particleCount: 150,
    spread: 80,
    origin: { y: 0.6 },
    colors: ['#ec4899', '#8b5cf6', '#3b82f6', '#f43f5e', '#10b981', '#f59e0b'],
    disableForReducedMotion: true,
  });
};

/**
 * Triggers a continuous fireworks show lasting a set duration.
 */
export const triggerFireworks = (durationMs: number = 3000) => {
  const animationEnd = Date.now() + durationMs;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };

  const randomInRange = (min: number, max: number) => {
    return Math.random() * (max - min) + min;
  };

  const interval: any = setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 40 * (timeLeft / durationMs);

    // Left blast
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      colors: ['#ec4899', '#8b5cf6', '#3b82f6'],
    });

    // Right blast
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      colors: ['#ec4899', '#8b5cf6', '#3b82f6'],
    });
  }, 250);
};

/**
 * Triggers side cannons (left and right) firing inwards.
 */
export const triggerSideCannons = () => {
  const end = Date.now() + (1.5 * 1000);
  const colors = ['#ec4899', '#8b5cf6', '#3b82f6'];

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
};
