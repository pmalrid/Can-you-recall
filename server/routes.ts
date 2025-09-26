import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // High Scores API Routes
  app.get("/api/high-scores", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const highScores = await storage.getTopHighScores(limit);
      res.json(highScores);
    } catch (error) {
      console.error("Error fetching high scores:", error);
      res.status(500).json({ error: "Failed to fetch high scores" });
    }
  });

  app.get("/api/high-scores/:playerName", async (req, res) => {
    try {
      const { playerName } = req.params;
      const highScore = await storage.getHighScoreByPlayer(playerName);
      res.json(highScore || null);
    } catch (error) {
      console.error("Error fetching player high score:", error);
      res.status(500).json({ error: "Failed to fetch player high score" });
    }
  });

  app.post("/api/high-scores", async (req, res) => {
    try {
      const { playerName, highestLevel, totalScore } = req.body;
      
      if (!playerName || typeof highestLevel !== 'number' || typeof totalScore !== 'number') {
        return res.status(400).json({ error: "Invalid request body" });
      }

      const highScore = await storage.createOrUpdateHighScore({
        playerName,
        highestLevel,
        totalScore
      });
      
      res.json(highScore);
    } catch (error) {
      console.error("Error saving high score:", error);
      res.status(500).json({ error: "Failed to save high score" });
    }
  });

  // Game Sessions API Routes
  app.post("/api/game-sessions", async (req, res) => {
    try {
      const { playerName, finalLevel, totalScore, failedAttempts, gameCompleted } = req.body;
      
      if (!playerName || typeof finalLevel !== 'number' || typeof totalScore !== 'number' || typeof failedAttempts !== 'number') {
        return res.status(400).json({ error: "Invalid request body" });
      }

      const session = await storage.createGameSession({
        playerName,
        finalLevel,
        totalScore,
        failedAttempts,
        gameCompleted: gameCompleted || false
      });
      
      res.json(session);
    } catch (error) {
      console.error("Error saving game session:", error);
      res.status(500).json({ error: "Failed to save game session" });
    }
  });

  app.get("/api/game-sessions/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const sessions = await storage.getRecentGameSessions(limit);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching recent sessions:", error);
      res.status(500).json({ error: "Failed to fetch recent sessions" });
    }
  });

  app.get("/api/player-stats/:playerName", async (req, res) => {
    try {
      const { playerName } = req.params;
      const stats = await storage.getPlayerStats(playerName);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching player stats:", error);
      res.status(500).json({ error: "Failed to fetch player stats" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
