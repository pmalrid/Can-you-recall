// API client functions for high scores and game sessions

export interface HighScore {
  id: number;
  playerName: string;
  highestLevel: number;
  totalScore: number;
  createdAt: string;
}

export interface GameSession {
  id: number;
  playerName: string;
  finalLevel: number;
  totalScore: number;
  failedAttempts: number;
  gameCompleted: boolean;
  createdAt: string;
}

export interface PlayerStats {
  totalGames: number;
  bestLevel: number;
  averageScore: number;
}

// High Scores API
export async function getTopHighScores(limit: number = 10): Promise<HighScore[]> {
  const response = await fetch(`/api/high-scores?limit=${limit}`);
  if (!response.ok) {
    throw new Error('Failed to fetch high scores');
  }
  return response.json();
}

export async function getPlayerHighScore(playerName: string): Promise<HighScore | null> {
  const response = await fetch(`/api/high-scores/${encodeURIComponent(playerName)}`);
  if (!response.ok) {
    throw new Error('Failed to fetch player high score');
  }
  return response.json();
}

export async function saveHighScore(playerName: string, highestLevel: number, totalScore: number): Promise<HighScore> {
  const response = await fetch('/api/high-scores', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      playerName,
      highestLevel,
      totalScore,
    }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to save high score');
  }
  return response.json();
}

// Game Sessions API
export async function saveGameSession(
  playerName: string, 
  finalLevel: number, 
  totalScore: number, 
  failedAttempts: number, 
  gameCompleted: boolean = false
): Promise<GameSession> {
  const response = await fetch('/api/game-sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      playerName,
      finalLevel,
      totalScore,
      failedAttempts,
      gameCompleted,
    }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to save game session');
  }
  return response.json();
}

export async function getRecentGameSessions(limit: number = 20): Promise<GameSession[]> {
  const response = await fetch(`/api/game-sessions/recent?limit=${limit}`);
  if (!response.ok) {
    throw new Error('Failed to fetch recent game sessions');
  }
  return response.json();
}

export async function getPlayerStats(playerName: string): Promise<PlayerStats> {
  const response = await fetch(`/api/player-stats/${encodeURIComponent(playerName)}`);
  if (!response.ok) {
    throw new Error('Failed to fetch player stats');
  }
  return response.json();
}