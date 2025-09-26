import { useEffect, useState } from "react";
import { useMemoryGame } from "../lib/stores/useMemoryGame";

export default function GameTimer() {
  const { gamePhase, displayPhase, timeRemaining, inputTimeRemaining } = useMemoryGame();
  const [localTime, setLocalTime] = useState(timeRemaining);
  const [localInputTime, setLocalInputTime] = useState(inputTimeRemaining);

  useEffect(() => {
    setLocalTime(timeRemaining);
  }, [timeRemaining]);

  useEffect(() => {
    setLocalInputTime(inputTimeRemaining);
  }, [inputTimeRemaining]);

  useEffect(() => {
    if (displayPhase === 'showing' && localTime > 0) {
      const timer = setInterval(() => {
        setLocalTime((prev: number) => Math.max(0, prev - 0.1));
      }, 100);

      return () => clearInterval(timer);
    }
  }, [displayPhase, localTime]);

  useEffect(() => {
    if (displayPhase === 'input' && localInputTime > 0) {
      const timer = setInterval(() => {
        setLocalInputTime((prev: number) => Math.max(0, prev - 0.1));
      }, 100);

      return () => clearInterval(timer);
    }
  }, [displayPhase, localInputTime]);

  if (gamePhase !== 'playing') {
    return null;
  }

  const progress = (localTime / 5) * 100;
  const inputProgress = (localInputTime / 10) * 100;
  const isLowTime = localTime <= 2;
  const isInputLowTime = localInputTime <= 3;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-white">
        {displayPhase === 'showing' ? 'Memorize the sequence!' : 'Enter the numbers'}
      </h2>
      
      {displayPhase === 'showing' && (
        <div className="space-y-2">
          <div className={`text-3xl font-bold transition-colors ${
            isLowTime ? 'text-red-400' : 'text-blue-400'
          }`}>
            {Math.ceil(localTime)}s
          </div>
          
          <div className="w-full bg-gray-600 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-full transition-all duration-100 ease-out ${
                isLowTime ? 'bg-red-500' : 'bg-blue-500'
              }`}
              style={{ 
                width: `${progress}%`,
                transition: localTime <= 1 ? 'none' : undefined 
              }}
            />
          </div>
        </div>
      )}

      {displayPhase === 'input' && (
        <div className="space-y-2">
          <div className={`text-2xl font-bold transition-colors ${
            isInputLowTime ? 'text-red-400' : 'text-green-400'
          }`}>
            Time to enter: {Math.ceil(localInputTime)}s
          </div>
          
          <div className="w-full bg-gray-600 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-full transition-all duration-100 ease-out ${
                isInputLowTime ? 'bg-red-500' : 'bg-green-500'
              }`}
              style={{ 
                width: `${inputProgress}%`,
                transition: localInputTime <= 1 ? 'none' : undefined 
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
