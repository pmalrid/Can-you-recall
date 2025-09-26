import { useEffect, useState } from "react";
import { useMemoryGame } from "../lib/stores/useMemoryGame";
import { useAudio } from "../lib/stores/useAudio";
import NumberSequenceDisplay from "./NumberSequenceDisplay";
import NumberInput from "./NumberInput";
import GameTimer from "./GameTimer";
import GameStats from "./GameStats";
import AudioControls from "./AudioControls";
import MusicSelector from "./MusicSelector";
import PlayerNameInput from "./PlayerNameInput";
import Leaderboard from "./Leaderboard";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Trophy, Play } from "lucide-react";

export default function MemoryGame() {
  const [currentView, setCurrentView] = useState<"game" | "leaderboard">("game");
  
  const { 
    gamePhase, 
    currentLevel, 
    currentSequence, 
    failedAttempts, 
    totalScore,
    playerName,
    setPlayerName,
    startGame, 
    restartGame,
    endGame 
  } = useMemoryGame();

  const { backgroundMusic, isMuted } = useAudio();

  useEffect(() => {
    // Start background music when game starts
    if (gamePhase === 'playing' && backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(console.log);
    } else if (backgroundMusic) {
      backgroundMusic.pause();
    }
  }, [gamePhase, backgroundMusic, isMuted]);

  const handleStartGame = () => {
    startGame();
  };

  const handleRestartGame = () => {
    restartGame();
  };

  const handlePlayerNameSubmit = (name: string) => {
    setPlayerName(name);
  };

  // Show leaderboard view
  if (currentView === "leaderboard") {
    return (
      <div className="min-h-screen p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header with navigation */}
          <div className="flex justify-between items-center">
            <Button 
              onClick={() => setCurrentView("game")}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              <Play className="h-4 w-4 mr-2" />
              Back to Game
            </Button>
            <AudioControls />
          </div>

          {/* Leaderboard */}
          <Leaderboard />
        </div>
      </div>
    );
  }

  // Show name input phase
  if (gamePhase === 'nameInput') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg space-y-6">
          <PlayerNameInput 
            onSubmit={handlePlayerNameSubmit}
            title="Welcome to Memory Challenge!"
            subtitle="Enter your name to save your high scores"
          />
          
          <div className="text-center">
            <Button 
              onClick={() => setCurrentView("leaderboard")}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              <Trophy className="h-4 w-4 mr-2" />
              View Leaderboard
            </Button>
          </div>
          
          <Card className="bg-gray-700/50 border-gray-600">
            <CardContent className="pt-4">
              <AudioControls />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gamePhase === 'ready') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-lg bg-gray-800/90 border-gray-700">
          <CardContent className="pt-6 text-center">
            <h1 className="text-4xl font-bold mb-4 text-white">Memory Challenge</h1>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Test your memory with increasingly long number sequences. 
              You'll have 5 seconds to memorize each sequence, then 10 seconds to enter it correctly.
              The game ends after 5 unsuccessful attempts.
            </p>
            <div className="space-y-4">
              <AudioControls />
              <Button 
                onClick={handleStartGame}
                size="lg"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3"
              >
                Start Game
              </Button>
              <Button 
                onClick={() => setCurrentView("leaderboard")}
                variant="outline"
                className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <Trophy className="h-4 w-4 mr-2" />
                View Leaderboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gamePhase === 'ended') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-lg bg-gray-800/90 border-gray-700">
          <CardContent className="pt-6 text-center">
            <h1 className="text-3xl font-bold mb-4 text-red-400">Game Over!</h1>
            <div className="space-y-3 mb-6">
              <p className="text-xl text-white">Final Score: Level {currentLevel}</p>
              <p className="text-gray-300">Total Points: {totalScore}</p>
              <p className="text-gray-400">You made 5 unsuccessful attempts</p>
            </div>
            <div className="space-y-4">
              <AudioControls />
              <Button 
                onClick={handleRestartGame}
                size="lg"
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3"
              >
                Play Again
              </Button>
              <Button 
                onClick={() => setCurrentView("leaderboard")}
                variant="outline"
                className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <Trophy className="h-4 w-4 mr-2" />
                View Leaderboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header with stats and audio controls */}
        <div className="flex justify-between items-center">
          <GameStats />
          <AudioControls />
        </div>

        {/* Main game area */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left side - Timer and Sequence Display */}
          <Card className="bg-gray-800/90 border-gray-700">
            <CardContent className="pt-6">
              <div className="space-y-6 text-center">
                <GameTimer />
                <NumberSequenceDisplay />
              </div>
            </CardContent>
          </Card>

          {/* Right side - Input and Instructions */}
          <Card className="bg-gray-800/90 border-gray-700">
            <CardContent className="pt-6">
              <NumberInput />
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="bg-gray-700/50 border-gray-600">
          <CardContent className="pt-4">
            <div className="text-center text-sm text-gray-300">
              <p className="mb-2">
                <strong className="text-white">How to play:</strong> Watch the numbers for 5 seconds, then you have 10 seconds to enter them in order.
              </p>
              <p>
                Wrong answer? Try again! Game ends after 5 failed attempts total or if you don't enter within 10 seconds.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
