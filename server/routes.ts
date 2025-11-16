import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSacredSoundSchema, insertTeachingSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Sacred Sounds endpoints
  app.get("/api/sacred-sounds", async (_req, res) => {
    try {
      const sounds = await storage.getAllSacredSounds();
      res.json(sounds);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sacred sounds" });
    }
  });

  app.get("/api/sacred-sounds/:id", async (req, res) => {
    try {
      const sound = await storage.getSacredSound(req.params.id);
      if (!sound) {
        return res.status(404).json({ error: "Sacred sound not found" });
      }
      res.json(sound);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sacred sound" });
    }
  });

  app.post("/api/sacred-sounds", async (req, res) => {
    try {
      const validatedData = insertSacredSoundSchema.parse(req.body);
      const sound = await storage.createSacredSound(validatedData);
      res.status(201).json(sound);
    } catch (error) {
      res.status(400).json({ error: "Invalid sacred sound data" });
    }
  });

  // Teachings endpoints
  app.get("/api/teachings", async (_req, res) => {
    try {
      const teachings = await storage.getAllTeachings();
      res.json(teachings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch teachings" });
    }
  });

  app.get("/api/teachings/:id", async (req, res) => {
    try {
      const teaching = await storage.getTeaching(req.params.id);
      if (!teaching) {
        return res.status(404).json({ error: "Teaching not found" });
      }
      res.json(teaching);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch teaching" });
    }
  });

  app.get("/api/teachings/sound/:soundId", async (req, res) => {
    try {
      const teachings = await storage.getTeachingsBySoundId(req.params.soundId);
      res.json(teachings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch teachings for sound" });
    }
  });

  app.post("/api/teachings", async (req, res) => {
    try {
      const validatedData = insertTeachingSchema.parse(req.body);
      const teaching = await storage.createTeaching(validatedData);
      res.status(201).json(teaching);
    } catch (error) {
      res.status(400).json({ error: "Invalid teaching data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
