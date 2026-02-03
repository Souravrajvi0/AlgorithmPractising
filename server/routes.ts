import { Router, Request, Response } from "express";
import { storage } from "./storage";
import { insertAlgorithmSchema, insertSessionSchema, insertAchievementSchema } from "../shared/schema";

export const router = Router();

router.get("/api/algorithms", async (_req: Request, res: Response) => {
  try {
    const algorithms = await storage.getAlgorithms();
    res.json(algorithms);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch algorithms" });
  }
});

router.get("/api/algorithms/due", async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 3;
    const algorithms = await storage.getDueAlgorithms(limit);
    res.json(algorithms);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch due algorithms" });
  }
});

router.get("/api/algorithms/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const algorithm = await storage.getAlgorithmById(id);
    if (!algorithm) {
      res.status(404).json({ error: "Algorithm not found" });
      return;
    }
    res.json(algorithm);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch algorithm" });
  }
});

router.post("/api/algorithms", async (req: Request, res: Response) => {
  try {
    const data = insertAlgorithmSchema.parse(req.body);
    const algorithm = await storage.createAlgorithm(data);
    res.status(201).json(algorithm);
  } catch (error) {
    res.status(400).json({ error: "Invalid algorithm data" });
  }
});

router.put("/api/algorithms/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const data = insertAlgorithmSchema.partial().parse(req.body);
    const algorithm = await storage.updateAlgorithm(id, data);
    if (!algorithm) {
      res.status(404).json({ error: "Algorithm not found" });
      return;
    }
    res.json(algorithm);
  } catch (error) {
    res.status(400).json({ error: "Invalid algorithm data" });
  }
});

router.post("/api/algorithms/:id/review", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const { easeFactor, interval, repetitions, nextReviewAt, lastScore } = req.body;
    
    const algorithm = await storage.updateAlgorithmSR(id, {
      easeFactor,
      interval,
      repetitions,
      nextReviewAt: new Date(nextReviewAt),
      lastScore,
    });
    
    if (!algorithm) {
      res.status(404).json({ error: "Algorithm not found" });
      return;
    }
    res.json(algorithm);
  } catch (error) {
    console.error("Review update error:", error);
    res.status(400).json({ error: "Failed to update review data" });
  }
});

router.get("/api/algorithms/:id/avg-wpm", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const avgWpm = await storage.getAvgWpmForAlgorithm(id);
    res.json({ avgWpm });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch average WPM" });
  }
});

router.delete("/api/algorithms/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    await storage.deleteAlgorithm(id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete algorithm" });
  }
});

router.get("/api/sessions", async (_req: Request, res: Response) => {
  try {
    const sessions = await storage.getSessions();
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

router.get("/api/sessions/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const session = await storage.getSessionById(id);
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch session" });
  }
});

router.get("/api/algorithms/:id/sessions", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const sessions = await storage.getSessionsByAlgorithmId(id);
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

router.post("/api/sessions", async (req: Request, res: Response) => {
  try {
    const data = insertSessionSchema.parse(req.body);
    const session = await storage.createSession(data);
    res.status(201).json(session);
  } catch (error) {
    console.error("Session creation error:", error);
    res.status(400).json({ error: "Invalid session data" });
  }
});

router.get("/api/achievements", async (_req: Request, res: Response) => {
  try {
    const achievements = await storage.getAchievements();
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch achievements" });
  }
});

router.post("/api/achievements", async (req: Request, res: Response) => {
  try {
    const data = insertAchievementSchema.parse(req.body);
    const achievement = await storage.createAchievement(data);
    res.status(201).json(achievement);
  } catch (error) {
    res.status(400).json({ error: "Invalid achievement data" });
  }
});

router.get("/api/stats", async (_req: Request, res: Response) => {
  try {
    const stats = await storage.getUserStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

router.put("/api/stats", async (req: Request, res: Response) => {
  try {
    const stats = await storage.updateUserStats(req.body);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Failed to update stats" });
  }
});
