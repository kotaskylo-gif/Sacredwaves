import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Sacred sounds table - stores information about ancient sacred sounds
export const sacredSounds = pgTable("sacred_sounds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  symbol: text("symbol").notNull(),
  origin: text("origin").notNull(),
  description: text("description").notNull(),
  meaning: text("meaning").notNull(),
  pronunciation: text("pronunciation").notNull(),
  imageUrl: text("image_url"),
  frequency: text("frequency"),
});

// Educational teachings table - detailed teachings about sacred sounds
export const teachings = pgTable("teachings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  soundId: varchar("sound_id").references(() => sacredSounds.id),
  category: text("category").notNull(),
  order: integer("order").notNull().default(0),
});

// Insert schemas
export const insertSacredSoundSchema = createInsertSchema(sacredSounds).omit({
  id: true,
});

export const insertTeachingSchema = createInsertSchema(teachings).omit({
  id: true,
});

// Types
export type InsertSacredSound = z.infer<typeof insertSacredSoundSchema>;
export type SacredSound = typeof sacredSounds.$inferSelect;
export type InsertTeaching = z.infer<typeof insertTeachingSchema>;
export type Teaching = typeof teachings.$inferSelect;

// Users table (keep existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
