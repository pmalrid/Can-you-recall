import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { users, highScores, gameSessions, type User, type InsertUser, type HighScore, type InsertHighScore, type GameSession, type InsertGameSession } from "@shared/schema";
import { desc, eq } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // High scores methods
  getTopHighScores(limit?: number): Promise<HighScore[]>;
  getHighScoreByPlayer(playerName: string): Promise<HighScore | undefined>;
  createOrUpdateHighScore(highScore: InsertHighScore): Promise<HighScore>;
  
  // Game sessions methods
  createGameSession(session: InsertGameSession): Promise<GameSession>;
  getRecentGameSessions(limit?: number): Promise<GameSession[]>;
  getPlayerStats(playerName: string): Promise<{
    totalGames: number;
    bestLevel: number;
    averageScore: number;
  }>;
}

// Initialize database connection
const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  // High scores methods
  async getTopHighScores(limit: number = 10): Promise<HighScore[]> {
    return await db
      .select()
      .from(highScores)
      .orderBy(desc(highScores.highestLevel), desc(highScores.totalScore))
      .limit(limit);
  }

  async getHighScoreByPlayer(playerName: string): Promise<HighScore | undefined> {
    const result = await db
      .select()
      .from(highScores)
      .where(eq(highScores.playerName, playerName))
      .limit(1);
    return result[0];
  }

  async createOrUpdateHighScore(highScore: InsertHighScore): Promise<HighScore> {
    // Check if player already has a high score
    const existing = await this.getHighScoreByPlayer(highScore.playerName);
    
    if (existing) {
      // Update only if new score is better
      if (highScore.highestLevel > existing.highestLevel || 
          (highScore.highestLevel === existing.highestLevel && highScore.totalScore > existing.totalScore)) {
        const result = await db
          .update(highScores)
          .set({
            highestLevel: highScore.highestLevel,
            totalScore: highScore.totalScore,
          })
          .where(eq(highScores.id, existing.id))
          .returning();
        return result[0];
      }
      return existing;
    } else {
      // Create new high score
      const result = await db.insert(highScores).values(highScore).returning();
      return result[0];
    }
  }

  // Game sessions methods
  async createGameSession(session: InsertGameSession): Promise<GameSession> {
    const result = await db.insert(gameSessions).values(session).returning();
    return result[0];
  }

  async getRecentGameSessions(limit: number = 20): Promise<GameSession[]> {
    return await db
      .select()
      .from(gameSessions)
      .orderBy(desc(gameSessions.createdAt))
      .limit(limit);
  }

  async getPlayerStats(playerName: string): Promise<{
    totalGames: number;
    bestLevel: number;
    averageScore: number;
  }> {
    const sessions = await db
      .select()
      .from(gameSessions)
      .where(eq(gameSessions.playerName, playerName));

    const totalGames = sessions.length;
    const bestLevel = totalGames > 0 ? Math.max(...sessions.map(s => s.finalLevel)) : 0;
    const averageScore = totalGames > 0 ? 
      sessions.reduce((sum, s) => sum + s.totalScore, 0) / totalGames : 0;

    return {
      totalGames,
      bestLevel,
      averageScore: Math.round(averageScore)
    };
  }
}

export const storage = new DatabaseStorage();
