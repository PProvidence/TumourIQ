import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  profileImage: text("profile_image"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const detections = pgTable("detections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  imageUrl: text("image_url").notNull(),
  tumorDetected: boolean("tumor_detected").notNull(),
  tumorType: text("tumor_type"),
  location: text("location"),
  summary: text("summary").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const loginUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
});

export const insertDetectionSchema = createInsertSchema(detections).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginUser = z.infer<typeof loginUserSchema>;
export type InsertDetection = z.infer<typeof insertDetectionSchema>;
export type User = typeof users.$inferSelect;
export type Detection = typeof detections.$inferSelect;

// Mock AI Response Schema
export const aiResponseSchema = z.object({
  tumorDetected: z.boolean(),
  tumorType: z.enum(["Glioma", "Meningioma", "Pituitary"]).nullable(),
  location: z.enum(["Frontal Lobe", "Temporal Lobe", "Cerebellum", "Parietal Lobe", "Occipital Lobe"]).nullable(),
  summary: z.string(),
});

export type AIResponse = z.infer<typeof aiResponseSchema>;
