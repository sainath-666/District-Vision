import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { patientsTable } from "./patients";
import { examinationsTable } from "./examinations";
import { districtsTable } from "./districts";

export const spectacleOrdersTable = pgTable("spectacle_orders", {
  id: serial("id").primaryKey(),
  orderCode: text("order_code").notNull().unique(),
  patientId: integer("patient_id").notNull().references(() => patientsTable.id),
  examinationId: integer("examination_id").notNull().references(() => examinationsTable.id),
  districtId: integer("district_id").notNull().references(() => districtsTable.id),
  lensType: text("lens_type", { enum: ["single_vision_distance", "single_vision_near", "bifocal", "progressive"] }).notNull(),
  status: text("status", { enum: ["pending", "manufacturing", "dispatched", "delivered"] }).notNull().default("pending"),
  orderedAt: timestamp("ordered_at", { withTimezone: true }).notNull().defaultNow(),
  expectedDelivery: date("expected_delivery"),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  smsAlertSent: boolean("sms_alert_sent").notNull().default(false),
  remarks: text("remarks"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSpectacleOrderSchema = createInsertSchema(spectacleOrdersTable).omit({ id: true, orderCode: true, orderedAt: true, createdAt: true, updatedAt: true });
export type InsertSpectacleOrder = z.infer<typeof insertSpectacleOrderSchema>;
export type SpectacleOrder = typeof spectacleOrdersTable.$inferSelect;
