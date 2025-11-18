import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const planSheets = pgTable("plan_sheets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  pageNumber: integer("page_number").notNull(),
  category: text("category"),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const phases = pgTable("phases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  order: integer("order").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const phaseSheetAssignments = pgTable("phase_sheet_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phaseId: varchar("phase_id").notNull(),
  sheetId: varchar("sheet_id").notNull(),
});

export const quantityTakeoffs = pgTable("quantity_takeoffs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  phaseId: varchar("phase_id"),
  category: text("category").notNull(),
  itemDescription: text("item_description").notNull(),
  quantity: text("quantity").notNull(),
  unit: text("unit").notNull(),
  itemType: text("item_type").notNull(),
  metadata: jsonb("metadata"),
  analyzedAt: timestamp("analyzed_at").defaultNow().notNull(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
});

export const insertPlanSheetSchema = createInsertSchema(planSheets).omit({
  id: true,
  uploadedAt: true,
});

export const insertPhaseSchema = createInsertSchema(phases).omit({
  id: true,
  createdAt: true,
});

export const insertPhaseSheetAssignmentSchema = createInsertSchema(phaseSheetAssignments).omit({
  id: true,
});

export const insertQuantityTakeoffSchema = createInsertSchema(quantityTakeoffs).omit({
  id: true,
  analyzedAt: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

export type InsertPlanSheet = z.infer<typeof insertPlanSheetSchema>;
export type PlanSheet = typeof planSheets.$inferSelect;

export type InsertPhase = z.infer<typeof insertPhaseSchema>;
export type Phase = typeof phases.$inferSelect;

export type InsertPhaseSheetAssignment = z.infer<typeof insertPhaseSheetAssignmentSchema>;
export type PhaseSheetAssignment = typeof phaseSheetAssignments.$inferSelect;

export type InsertQuantityTakeoff = z.infer<typeof insertQuantityTakeoffSchema>;
export type QuantityTakeoff = typeof quantityTakeoffs.$inferSelect;

export const SHEET_CATEGORIES = [
  "Phasing",
  "Drainage",
  "Utilities",
  "Grading",
  "Paving",
  "Striping",
  "Signage",
  "Details",
  "General",
] as const;

export type SheetCategory = typeof SHEET_CATEGORIES[number];

export const ITEM_TYPES = [
  "Linear",
  "Area", 
  "Volume",
  "Count",
] as const;

export type ItemType = typeof ITEM_TYPES[number];

export const UNITS = [
  "LF",
  "SF",
  "SY",
  "CY",
  "EA",
  "TON",
  "MILE",
] as const;

export type Unit = typeof UNITS[number];
