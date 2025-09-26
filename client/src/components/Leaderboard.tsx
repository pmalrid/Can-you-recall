import { useState, useEffect } from "react";
import { getTopHighScores, type HighScore } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Trophy, Medal, Award } from "lucide-react";

export default function Leaderboard() {
  const [highScores, setHighScores] = useState<HighScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHighScores();
  }, []);

  const loadHighScores = async () => {
    try {
      setLoading(true);
      const scores = await getTopHighScores(10);
      setHighScores(scores);
      setError(null);
    } catch (err) {
      setError('Failed to load high scores');
      console.error('Error loading high scores:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return <div className="h-6 w-6 flex items-center justify-center text-lg font-bold text-gray-400">#{rank}</div>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <Card className="bg-gray-800/90 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-400">Loading leaderboard...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-gray-800/90 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-red-400 mb-2">{error}</div>
            <button 
              onClick={loadHighScores}
              className="text-blue-400 hover:text-blue-300 underline"
            >
              Try again
            </button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800/90 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        {highScores.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No high scores yet. Be the first to play!
          </div>
        ) : (
          <div className="space-y-3">
            {highScores.map((score, index) => {
              const rank = index + 1;
              return (
                <div 
                  key={score.id}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    rank <= 3 ? 'bg-gray-700/50' : 'bg-gray-700/30'
                  }`}
                >
                  <div className="flex-shrink-0">
                    {getRankIcon(rank)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="font-semibold text-white truncate">
                        {score.playerName}
                      </div>
                      <Badge 
                        variant="secondary" 
                        className="bg-blue-600/20 text-blue-300 border-blue-600/30"
                      >
                        Level {score.highestLevel}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="text-yellow-400 font-medium">
                        {score.totalScore.toLocaleString()} points
                      </div>
                      <div className="text-gray-400">
                        {formatDate(score.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        <div className="mt-4 pt-4 border-t border-gray-600">
          <button 
            onClick={loadHighScores}
            className="text-sm text-blue-400 hover:text-blue-300 underline"
          >
            Refresh leaderboard
          </button>
        </div>
      </CardContent>
    </Card>
  );
}