import { useState, useRef, useEffect } from "react";
import { useMemoryGame } from "../lib/stores/useMemoryGame";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export default function NumberInput() {
  const { 
    displayPhase, 
    userInput, 
    currentSequence, 
    isCorrectSoFar,
    submitInput, 
    clearInput 
  } = useMemoryGame();
  
  const [currentNumber, setCurrentNumber] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (displayPhase === 'input' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [displayPhase]);

  const handleSubmitNumber = () => {
    const number = parseInt(currentNumber);
    if (!isNaN(number) && number >= 0 && number <= 9) {
      submitInput(number);
      setCurrentNumber('');
      
      // Keep focus on input for next number
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmitNumber();
    }
  };

  const handleClear = () => {
    clearInput();
    setCurrentNumber('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  if (displayPhase !== 'input') {
    return (
      <div className="text-center text-gray-400 py-8">
        <div className="text-6xl mb-4">👀</div>
        <p>Watch carefully and memorize the sequence!</p>
      </div>
    );
  }

  const isSequenceComplete = userInput.length === currentSequence.length;
  const needsInput = userInput.length < currentSequence.length;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold mb-2 text-white">
          Enter Number {userInput.length + 1} of {currentSequence.length}
        </h3>
        <p className="text-gray-300 text-sm">
          Enter the {userInput.length + 1}{userInput.length === 0 ? 'st' : userInput.length === 1 ? 'nd' : userInput.length === 2 ? 'rd' : 'th'} number from the sequence
        </p>
      </div>

      {needsInput && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              type="number"
              min="0"
              max="9"
              value={currentNumber}
              onChange={(e) => setCurrentNumber(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter digit (0-9)"
              className="text-center text-2xl h-16 bg-gray-700 border-gray-600 text-white"
            />
            <Button
              onClick={handleSubmitNumber}
              disabled={currentNumber === '' || isNaN(parseInt(currentNumber))}
              className="h-16 px-6 bg-blue-600 hover:bg-blue-700"
            >
              Add
            </Button>
          </div>
          
          <div className="text-center text-sm text-gray-400">
            Press Enter or click Add to submit each number
          </div>
        </div>
      )}

      {userInput.length > 0 && (
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-sm text-gray-300 mb-2">Your sequence so far:</div>
            <div className="text-2xl font-mono tracking-wider text-white">
              {userInput.join(' - ')}
            </div>
          </div>

          <div className="flex gap-2 justify-center">
            <Button
              onClick={handleClear}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Clear All
            </Button>
          </div>
        </div>
      )}

      {isSequenceComplete && (
        <div className="text-center">
          {isCorrectSoFar ? (
            <div className="text-green-400 text-lg font-semibold">
              🎉 Correct! Moving to next level...
            </div>
          ) : (
            <div className="text-red-400 text-lg font-semibold">
              ❌ Incorrect. New sequence coming up...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
