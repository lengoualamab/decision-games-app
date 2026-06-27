import { useState, useEffect } from 'react';

/**
 * Hook and utilities for cryptographically secure pseudo-random number generation.
 * Uses window.crypto.getRandomValues() to ensure high-quality and unbiased random selection,
 * falling back to Math.random() if the Web Crypto API is unavailable.
 */
export const useSecureRandom = () => {
  const [isSecure, setIsSecure] = useState<boolean>(false);

  useEffect(() => {
    setIsSecure(typeof window !== 'undefined' && !!window.crypto && !!window.crypto.getRandomValues);
  }, []);

  /**
   * Generates a cryptographically secure random float between 0 (inclusive) and 1 (exclusive).
   */
  const getRandomFloat = (): number => {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
      const array = new Uint32Array(1);
      window.crypto.getRandomValues(array);
      // Map 32-bit unsigned integer [0, 4294967295] to float [0, 1)
      return array[0] / 4294967296;
    }
    return Math.random();
  };

  /**
   * Generates a random integer between min (inclusive) and max (inclusive).
   */
  const getRandomInt = (min: number, max: number): number => {
    const r = getRandomFloat();
    return Math.floor(r * (max - min + 1)) + min;
  };

  /**
   * Selects a random item from an array.
   */
  const getRandomItem = <T>(arr: T[]): T => {
    if (arr.length === 0) {
      throw new Error("Cannot select from an empty array");
    }
    const index = getRandomInt(0, arr.length - 1);
    return arr[index];
  };

  /**
   * Shuffles an array using the Fisher-Yates algorithm powered by secure random numbers.
   * Returns a new array.
   */
  const shuffleArray = <T>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = getRandomInt(0, i);
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  };

  return {
    isSecure,
    getRandomFloat,
    getRandomInt,
    getRandomItem,
    shuffleArray,
  };
};
