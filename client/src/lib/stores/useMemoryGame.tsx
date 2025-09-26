import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { saveHighScore, saveGameSession } from "../api";

export type GamePhase = "nameInput" | "ready" | "playing" | "ended";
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
  inputTimeRemaining: number;
  isCorrectSoFar: boolean;
  playerName: string;
  lastCompletedLevel: number;
  
  // Actions
  setPlayerName: (name: string) => void;
  startGame: () => void;
  restartGame: () => void;
  endGame: () => void;
  generateNewSequence: () => void;
  submitInput: (number: number) => void;
  submitCompleteSequence: (inputString: string) => void;
  clearInput: () => void;
  nextLevel: () => void;
  recordFailedAttempt: () => void;
  startTimer: () => void;
  stopTimer: () => void;
  saveScore: () => Promise<void>;
}

export const useMemoryGame = create<MemoryGameState>()(
  subscribeWithSelector((set, get) => {
    let timerInterval: NodeJS.Timeout | null = null;
    let inputTimerInterval: NodeJS.Timeout | null = null;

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
          
          // Start the 10-second input countdown
          startInputTimer();
          console.log('Input timer started - 10 seconds to enter sequence');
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

    const startInputTimer = () => {
      if (inputTimerInterval) {
        clearInterval(inputTimerInterval);
      }

      set({ inputTimeRemaining: 10 });

      inputTimerInterval = setInterval(() => {
        const { inputTimeRemaining: currentTime } = get();
        
        if (currentTime <= 0.1) {
          clearInterval(inputTimerInterval!);
          inputTimerInterval = null;
          
          // Game over - time ran out
          console.log('Input timer expired - Game Over!');
          const { endGame } = get();
          endGame();
        } else {
          set({ inputTimeRemaining: currentTime - 0.1 });
        }
      }, 100);
    };

    const stopInputTimer = () => {
      if (inputTimerInterval) {
        clearInterval(inputTimerInterval);
        inputTimerInterval = null;
      }
    };

    return {
      // Initial state
      gamePhase: "nameInput",
      displayPhase: "showing",
      currentLevel: 1,
      currentSequence: [],
      userInput: [],
      failedAttempts: 0,
      totalScore: 0,
      timeRemaining: 5,
      inputTimeRemaining: 10,
      isCorrectSoFar: true,
      playerName: "",
      lastCompletedLevel: 0,

      setPlayerName: (name: string) => {
        set({ playerName: name, gamePhase: "ready" });
      },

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
          lastCompletedLevel: 0,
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
          lastCompletedLevel: 0,
        });
        startTimer();
      },

      endGame: async () => {
        stopTimer();
        stopInputTimer();
        set({ gamePhase: "ended" });
        
        // Auto-save the score
        const { saveScore } = get();
        try {
          await saveScore();
        } catch (error) {
          console.error("Failed to save score:", error);
        }
      },

      generateNewSequence: () => {
        const { currentLevel } = get();
        const newSequence = generateSequence(currentLevel);
        stopInputTimer(); // Stop any running input timer
        set({
          currentSequence: newSequence,
          userInput: [],
          displayPhase: "showing",
          timeRemaining: 5,
          inputTimeRemaining: 10,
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

      submitCompleteSequence: (inputString: string) => {
        const { currentSequence, currentLevel, totalScore } = get();
        
        // Stop the input timer since user submitted an answer
        stopInputTimer();
        console.log('Input timer stopped - sequence submitted');
        
        // Parse the input string into an array of numbers
        const parsedInput = inputString.trim().split('').map(char => parseInt(char)).filter(num => !isNaN(num));
        
        console.log('Submit complete sequence:', inputString, 'Parsed as:', parsedInput);
        console.log('Expected sequence:', currentSequence);

        // Check if input length matches expected sequence length
        if (parsedInput.length !== currentSequence.length) {
          console.log('Length mismatch - expected', currentSequence.length, 'got', parsedInput.length);
          set({
            userInput: parsedInput,
            isCorrectSoFar: false,
          });
          return;
        }

        // Check if the sequence is correct
        const isCorrect = parsedInput.every((num, idx) => num === currentSequence[idx]);
        
        set({
          userInput: parsedInput,
          isCorrectSoFar: isCorrect,
        });

        console.log('Is sequence correct?', isCorrect);

        if (isCorrect) {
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
          inputTimeRemaining: 10,
          isCorrectSoFar: true,
          lastCompletedLevel: currentLevel, // Track the level that was just completed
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

      saveScore: async () => {
        const { playerName, lastCompletedLevel, totalScore, failedAttempts } = get();
        
        if (!playerName.trim()) {
          console.log("No player name provided, skipping score save");
          return;
        }

        try {
          console.log("Saving high score for", playerName, "- Last completed level:", lastCompletedLevel, "Score:", totalScore);
          
          // Save high score using the last successfully completed level
          await saveHighScore(playerName, lastCompletedLevel, totalScore);
          
          // Save game session using the last successfully completed level
          await saveGameSession(playerName, lastCompletedLevel, totalScore, failedAttempts, false);
          
          console.log("Score saved successfully!");
        } catch (error) {
          console.error("Failed to save score:", error);
        }
      },

      startTimer,
      stopTimer,
    };
  })
);
