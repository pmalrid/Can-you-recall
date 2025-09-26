import { useMemoryGame } from "../lib/stores/useMemoryGame";
import { Card, CardContent } from "./ui/card";

export default function GameStats() {
  const { currentLevel, failedAttempts, totalScore, gamePhase } = useMemoryGame();

  if (gamePhase !== 'playing') {
    return null;
  }

  return (
    <Card className="bg-gray-800/90 border-gray-700">
      <CardContent className="pt-4 pb-4">
        <div className="flex gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-400">{currentLevel}</div>
            <div className="text-xs text-gray-300 uppercase tracking-wider">Level</div>
          </div>
          <div className="w-px bg-gray-600"></div>
          <div>
            <div className="text-2xl font-bold text-yellow-400">{totalScore}</div>
            <div className="text-xs text-gray-300 uppercase tracking-wider">Score</div>
          </div>
          <div className="w-px bg-gray-600"></div>
          <div>
            <div className="text-2xl font-bold text-red-400">{failedAttempts}/5</div>
            <div className="text-xs text-gray-300 uppercase tracking-wider">Failed</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
