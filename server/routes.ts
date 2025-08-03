import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import { mockTumorDetection } from "./ai-model";
import { insertUserSchema, loginUserSchema, insertDetectionSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only JPEG, JPG, and PNG images are allowed"));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // User authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      const { password, ...userWithoutPassword } = user;
      
      res.status(201).json({ user: userWithoutPassword });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data", error });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginUserSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(400).json({ message: "Invalid login data", error });
    }
  });

  // Tumor detection endpoint
  app.post("/api/predict", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const userId = req.body.userId;
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      // Generate mock AI prediction
      const prediction = mockTumorDetection();
      
      // Save the uploaded file with proper extension
      const fileExtension = path.extname(req.file.originalname);
      const fileName = `${req.file.filename}${fileExtension}`;
      const oldPath = req.file.path;
      const newPath = path.join(uploadDir, fileName);
      
      fs.renameSync(oldPath, newPath);
      
      // Save detection to storage
      const detection = await storage.createDetection({
        userId,
        imageUrl: `/uploads/${fileName}`,
        tumorDetected: prediction.tumorDetected,
        tumorType: prediction.tumorType,
        location: prediction.location,
        summary: prediction.summary,
      });

      res.json({ ...prediction, detectionId: detection.id });
    } catch (error) {
      res.status(500).json({ message: "Detection failed", error });
    }
  });

  // Get user's detection history
  app.get("/api/detections/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const detections = await storage.getDetectionsByUserId(userId);
      res.json(detections);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch detections", error });
    }
  });

  // Serve uploaded images
  app.use("/uploads", express.static(uploadDir));

  // Get user profile
  app.get("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const user = await storage.getUser(id);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user", error });
    }
  });

  // Update user profile
  app.patch("/api/users/:id", upload.single("profileImage"), async (req, res) => {
    try {
      const { id } = req.params;
      const updates: any = { ...req.body };
      
      // Handle profile image upload
      if (req.file) {
        const fileExtension = path.extname(req.file.originalname);
        const fileName = `profile_${req.file.filename}${fileExtension}`;
        const oldPath = req.file.path;
        const newPath = path.join(uploadDir, fileName);
        
        fs.renameSync(oldPath, newPath);
        updates.profileImage = `/uploads/${fileName}`;
      }

      const updatedUser = await storage.updateUser(id, updates);
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user", error });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
