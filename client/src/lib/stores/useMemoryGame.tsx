import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "ready" | "playing" | "ended";
export type DisplayPhase = "showing" | "input";

interface MemoryGameState {
  // Game state
  gamePhase: GamePhase;
  displayPhase: DisplayPhase;
  currentLevel: number;
  currentSequence: number[];
  userInput: number[];
  failedAttempts: number;
  totalScore: number;
  timeRemaining: number;
  isCorrectSoFar: boolean;
  
  // Actions
  startGame: () => void;
  restartGame: () => void;
  endGame: () => void;
  generateNewSequence: () => void;
  submitInput: (number: number) => void;
  clearInput: () => void;
  nextLevel: () => void;
  recordFailedAttempt: () => void;
  startTimer: () => void;
  stopTimer: () => void;
}

export const useMemoryGame = create<MemoryGameState>()(
  subscribeWithSelector((set, get) => {
    let timerInterval: NodeJS.Timeout | null = null;

    const generateSequence = (length: number): number[] => {
      return Array.from({ length }, () => Math.floor(Math.random() * 10));
    };

    const startTimer = () => {
      const { timeRemaining } = get();
      
      if (timerInterval) {
        clearInterval(timerInterval);
      }

      set({ timeRemaining: 5 });

      timerInterval = setInterval(() => {
        const { timeRemaining: currentTime } = get();
        
        if (currentTime <= 0.1) {
          clearInterval(timerInterval!);
          timerInterval = null;
          set({ 
            displayPhase: "input",
            timeRemaining: 0 
          });
        } else {
          set({ timeRemaining: currentTime - 0.1 });
        }
      }, 100);
    };

    const stopTimer = () => {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
    };

    return {
      // Initial state
      gamePhase: "ready",
      displayPhase: "showing",
      currentLevel: 1,
      currentSequence: [],
      userInput: [],
      failedAttempts: 0,
      totalScore: 0,
      timeRemaining: 5,
      isCorrectSoFar: true,

      startGame: () => {
        const newSequence = generateSequence(1);
        set({
          gamePhase: "playing",
          displayPhase: "showing",
          currentLevel: 1,
          currentSequence: newSequence,
          userInput: [],
          failedAttempts: 0,
          totalScore: 0,
          timeRemaining: 5,
          isCorrectSoFar: true,
        });
        startTimer();
      },

      restartGame: () => {
        stopTimer();
        const newSequence = generateSequence(1);
        set({
          gamePhase: "playing",
          displayPhase: "showing",
          currentLevel: 1,
          currentSequence: newSequence,
          userInput: [],
          failedAttempts: 0,
          totalScore: 0,
          timeRemaining: 5,
          isCorrectSoFar: true,
        });
        startTimer();
      },

      endGame: () => {
        stopTimer();
        set({ gamePhase: "ended" });
      },

      generateNewSequence: () => {
        const { currentLevel } = get();
        const newSequence = generateSequence(currentLevel);
        set({
          currentSequence: newSequence,
          userInput: [],
          displayPhase: "showing",
          timeRemaining: 5,
          isCorrectSoFar: true,
        });
        startTimer();
      },

      submitInput: (number: number) => {
        const { userInput, currentSequence, currentLevel, totalScore } = get();
        const newInput = [...userInput, number];
        const inputIndex = newInput.length - 1;
        const isCorrect = newInput[inputIndex] === currentSequence[inputIndex];
        const isSequenceCorrectSoFar = newInput.every((num, idx) => num === currentSequence[idx]);

        console.log('Submit input:', number, 'Sequence so far:', newInput);
        console.log('Is correct so far:', isSequenceCorrectSoFar);
        console.log('Sequence complete?', newInput.length === currentSequence.length);

        set({
          userInput: newInput,
          isCorrectSoFar: isSequenceCorrectSoFar,
        });

        // Check if sequence is complete
        if (newInput.length === currentSequence.length) {
          if (isSequenceCorrectSoFar) {
            // Correct sequence - move to next level
            console.log('Correct sequence! Moving to next level in 2 seconds...');
            const newScore = totalScore + (currentLevel * 10);
            set({
              totalScore: newScore,
            });
            
            setTimeout(() => {
              console.log('Timeout triggered, calling nextLevel...');
              const store = get();
              store.nextLevel();
            }, 2000);
          } else {
            // Incorrect sequence - record failed attempt
            console.log('Incorrect sequence! Generating new sequence in 2 seconds...');
            setTimeout(() => {
              console.log('Timeout triggered, recording failed attempt...');
              const store = get();
              store.recordFailedAttempt();
            }, 2000);
          }
        }
      },

      clearInput: () => {
        set({
          userInput: [],
          isCorrectSoFar: true,
        });
      },

      nextLevel: () => {
        const { currentLevel } = get();
        const newLevel = currentLevel + 1;
        const newSequence = generateSequence(newLevel);
        
        console.log('nextLevel called! Current level:', currentLevel, 'New level:', newLevel);
        console.log('New sequence generated:', newSequence);
        
        set({
          currentLevel: newLevel,
          currentSequence: newSequence,
          userInput: [],
          displayPhase: "showing",
          timeRemaining: 5,
          isCorrectSoFar: true,
        });
        
        console.log('Starting timer for new level...');
        startTimer();
      },

      recordFailedAttempt: () => {
        const { failedAttempts } = get();
        const newFailedAttempts = failedAttempts + 1;
        
        set({ failedAttempts: newFailedAttempts });

        if (newFailedAttempts >= 5) {
          get().endGame();
        } else {
          // Generate new sequence for retry
          get().generateNewSequence();
        }
      },

      startTimer,
      stopTimer,
    };
  })
);
