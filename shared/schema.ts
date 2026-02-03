import { pgTable, text, serial, integer, timestamp, jsonb, real, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const algorithms = pgTable("algorithms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  code: text("code").notNull(),
  difficulty: text("difficulty").default("medium"),
  timeComplexity: text("time_complexity"),
  spaceComplexity: text("space_complexity"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  // Spaced repetition fields
  nextReviewAt: timestamp("next_review_at").defaultNow(),
  easeFactor: real("ease_factor").default(2.5),
  interval: integer("interval").default(0),
  repetitions: integer("repetitions").default(0),
  lastReviewedAt: timestamp("last_reviewed_at"),
  lastScore: real("last_score"),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  algorithmId: integer("algorithm_id").references(() => algorithms.id, { onDelete: "cascade" }).notNull(),
  algorithmName: text("algorithm_name").notNull(),
  mode: text("mode").notNull(),
  rawWpm: real("raw_wpm").notNull(),
  netWpm: real("net_wpm").notNull(),
  cpm: real("cpm").notNull(),
  accuracy: real("accuracy").notNull(),
  timeMs: integer("time_ms").notNull(),
  totalChars: integer("total_chars").notNull(),
  correctChars: integer("correct_chars").notNull(),
  mistakes: jsonb("mistakes").notNull(),
  blindAnalysis: jsonb("blind_analysis"),
  formattingScore: jsonb("formatting_score"),
  pausePositions: jsonb("pause_positions").notNull(),
  pauseInfos: jsonb("pause_infos"),
  longestPauseMs: integer("longest_pause_ms").notNull(),
  mistakeHistory: jsonb("mistake_history"),
  eventSummary: jsonb("event_summary"),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
  // Spaced repetition score (0-5 like Anki: 0=blackout, 5=perfect)
  srScore: integer("sr_score"),
});

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

export const userStats = pgTable("user_stats", {
  id: serial("id").primaryKey(),
  totalSessions: integer("total_sessions").default(0).notNull(),
  totalPracticeTimeMs: integer("total_practice_time_ms").default(0).notNull(),
  currentStreak: integer("current_streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  lastPracticeDate: timestamp("last_practice_date"),
  preferences: jsonb("preferences"),
  dailyGoal: integer("daily_goal").default(3),
  todayCompleted: integer("today_completed").default(0),
  todayDate: text("today_date"),
});

export const insertAlgorithmSchema = createInsertSchema(algorithms).omit({
  id: true,
  createdAt: true,
  nextReviewAt: true,
  easeFactor: true,
  interval: true,
  repetitions: true,
  lastReviewedAt: true,
  lastScore: true,
}).extend({
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  timeComplexity: z.string().optional(),
  spaceComplexity: z.string().optional(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  completedAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  unlockedAt: true,
});

export type Algorithm = typeof algorithms.$inferSelect;
export type InsertAlgorithm = z.infer<typeof insertAlgorithmSchema>;
export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type UserStats = typeof userStats.$inferSelect;
