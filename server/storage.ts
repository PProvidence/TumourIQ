import { type User, type InsertUser, type Detection, type InsertDetection } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>): Promise<User | undefined>;
  
  // Detection operations
  createDetection(detection: InsertDetection): Promise<Detection>;
  getDetectionsByUserId(userId: string): Promise<Detection[]>;
  getDetection(id: string): Promise<Detection | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private detections: Map<string, Detection>;

  constructor() {
    this.users = new Map();
    this.detections = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = { 
      ...insertUser, 
      id, 
      password: hashedPassword,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async createDetection(detection: InsertDetection): Promise<Detection> {
    const id = randomUUID();
    const newDetection: Detection = {
      ...detection,
      id,
      createdAt: new Date(),
    };
    this.detections.set(id, newDetection);
    return newDetection;
  }

  async getDetectionsByUserId(userId: string): Promise<Detection[]> {
    return Array.from(this.detections.values())
      .filter(detection => detection.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getDetection(id: string): Promise<Detection | undefined> {
    return this.detections.get(id);
  }
}

export const storage = new MemStorage();
