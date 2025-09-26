import { useMemoryGame } from "../lib/stores/useMemoryGame";

export default function NumberSequenceDisplay() {
  const { displayPhase, currentSequence, userInput, isCorrectSoFar } = useMemoryGame();

  if (displayPhase === 'showing') {
    return (
      <div className="space-y-4">
        <div className="text-sm text-gray-300 uppercase tracking-wider">
          Level Sequence
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {currentSequence.map((number: number, index: number) => (
            <div
              key={index}
              className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center text-2xl font-bold text-white animate-pulse"
            >
              {number}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (displayPhase === 'input') {
    return (
      <div className="space-y-4">
        <div className="text-sm text-gray-300 uppercase tracking-wider">
          Your Progress
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {currentSequence.map((number: number, index: number) => {
            const isEntered = index < userInput.length;
            const isCorrect = isEntered && userInput[index] === number;
            const isIncorrect = isEntered && !isCorrect;
            
            return (
              <div
                key={index}
                className={`w-16 h-16 rounded-lg flex items-center justify-center text-2xl font-bold transition-colors ${
                  isEntered
                    ? isCorrect
                      ? 'bg-green-600 text-white'
                      : 'bg-red-600 text-white'
                    : 'bg-gray-600 text-gray-300'
                }`}
              >
                {isEntered ? userInput[index] : '?'}
              </div>
            );
          })}
        </div>
        
        {!isCorrectSoFar && userInput.length > 0 && (
          <div className="text-red-400 text-sm">
            Incorrect sequence. Keep trying!
          </div>
        )}
      </div>
    );
  }

  return null;
}
