import { db } from "./db";
import { algorithms, sessions, achievements, userStats } from "../shared/schema";
import type { Algorithm, InsertAlgorithm, Session, InsertSession, Achievement, InsertAchievement, UserStats } from "../shared/schema";
import { eq, desc, lte, isNull, or, sql } from "drizzle-orm";

export interface IStorage {
  getAlgorithms(): Promise<Algorithm[]>;
  getAlgorithmById(id: number): Promise<Algorithm | undefined>;
  createAlgorithm(algorithm: InsertAlgorithm): Promise<Algorithm>;
  updateAlgorithm(id: number, algorithm: Partial<Algorithm>): Promise<Algorithm | undefined>;
  deleteAlgorithm(id: number): Promise<void>;
  getDueAlgorithms(limit?: number): Promise<Algorithm[]>;
  updateAlgorithmSR(id: number, srData: { easeFactor: number; interval: number; repetitions: number; nextReviewAt: Date; lastScore: number }): Promise<Algorithm | undefined>;
  
  getSessions(): Promise<Session[]>;
  getSessionById(id: number): Promise<Session | undefined>;
  getSessionsByAlgorithmId(algorithmId: number): Promise<Session[]>;
  createSession(session: InsertSession): Promise<Session>;
  getAvgWpmForAlgorithm(algorithmId: number): Promise<number>;
  
  getAchievements(): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  
  getUserStats(): Promise<UserStats | undefined>;
  updateUserStats(stats: Partial<UserStats>): Promise<UserStats>;
}

export class DatabaseStorage implements IStorage {
  async getAlgorithms(): Promise<Algorithm[]> {
    return db.select().from(algorithms).orderBy(desc(algorithms.createdAt));
  }

  async getAlgorithmById(id: number): Promise<Algorithm | undefined> {
    const result = await db.select().from(algorithms).where(eq(algorithms.id, id));
    return result[0];
  }

  async createAlgorithm(algorithm: InsertAlgorithm): Promise<Algorithm> {
    const result = await db.insert(algorithms).values(algorithm).returning();
    return result[0];
  }

  async updateAlgorithm(id: number, algorithm: Partial<Algorithm>): Promise<Algorithm | undefined> {
    const result = await db.update(algorithms).set(algorithm).where(eq(algorithms.id, id)).returning();
    return result[0];
  }

  async deleteAlgorithm(id: number): Promise<void> {
    await db.delete(algorithms).where(eq(algorithms.id, id));
  }

  async getDueAlgorithms(limit: number = 3): Promise<Algorithm[]> {
    const now = new Date();
    const result = await db.select().from(algorithms)
      .where(or(
        isNull(algorithms.nextReviewAt),
        lte(algorithms.nextReviewAt, now)
      ))
      .orderBy(algorithms.nextReviewAt)
      .limit(limit);
    return result;
  }

  async updateAlgorithmSR(
    id: number, 
    srData: { easeFactor: number; interval: number; repetitions: number; nextReviewAt: Date; lastScore: number }
  ): Promise<Algorithm | undefined> {
    const result = await db.update(algorithms).set({
      easeFactor: srData.easeFactor,
      interval: srData.interval,
      repetitions: srData.repetitions,
      nextReviewAt: srData.nextReviewAt,
      lastReviewedAt: new Date(),
      lastScore: srData.lastScore,
    }).where(eq(algorithms.id, id)).returning();
    return result[0];
  }

  async getSessions(): Promise<Session[]> {
    return db.select().from(sessions).orderBy(desc(sessions.completedAt));
  }

  async getSessionById(id: number): Promise<Session | undefined> {
    const result = await db.select().from(sessions).where(eq(sessions.id, id));
    return result[0];
  }

  async getSessionsByAlgorithmId(algorithmId: number): Promise<Session[]> {
    return db.select().from(sessions).where(eq(sessions.algorithmId, algorithmId)).orderBy(desc(sessions.completedAt));
  }

  async getAvgWpmForAlgorithm(algorithmId: number): Promise<number> {
    const result = await db.select({ avgWpm: sql<number>`AVG(${sessions.netWpm})` })
      .from(sessions)
      .where(eq(sessions.algorithmId, algorithmId));
    return result[0]?.avgWpm || 0;
  }

  async createSession(session: InsertSession): Promise<Session> {
    const result = await db.insert(sessions).values(session).returning();
    
    const stats = await this.getUserStats();
    if (stats) {
      const today = new Date().toDateString();
      const lastPractice = stats.lastPracticeDate ? new Date(stats.lastPracticeDate).toDateString() : null;
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      
      let newStreak = stats.currentStreak;
      if (lastPractice === yesterday) {
        newStreak = stats.currentStreak + 1;
      } else if (lastPractice !== today) {
        newStreak = 1;
      }

      // Update today's completed count
      let todayCompleted = stats.todayCompleted || 0;
      if (stats.todayDate === today) {
        todayCompleted += 1;
      } else {
        todayCompleted = 1;
      }
      
      await this.updateUserStats({
        totalSessions: stats.totalSessions + 1,
        totalPracticeTimeMs: stats.totalPracticeTimeMs + session.timeMs,
        currentStreak: newStreak,
        longestStreak: Math.max(stats.longestStreak, newStreak),
        lastPracticeDate: new Date(),
        todayCompleted,
        todayDate: today,
      });
    }
    
    return result[0];
  }

  async getAchievements(): Promise<Achievement[]> {
    return db.select().from(achievements).orderBy(desc(achievements.unlockedAt));
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const result = await db.insert(achievements).values(achievement).returning();
    return result[0];
  }

  async getUserStats(): Promise<UserStats | undefined> {
    const result = await db.select().from(userStats);
    if (result.length === 0) {
      const newStats = await db.insert(userStats).values({}).returning();
      return newStats[0];
    }
    return result[0];
  }

  async updateUserStats(stats: Partial<UserStats>): Promise<UserStats> {
    const existing = await this.getUserStats();
    if (!existing) {
      const result = await db.insert(userStats).values(stats).returning();
      return result[0];
    }
    const result = await db.update(userStats).set(stats).where(eq(userStats.id, existing.id)).returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();
