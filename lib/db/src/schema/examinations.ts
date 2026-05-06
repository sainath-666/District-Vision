import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { patientsTable } from "./patients";
import { districtsTable } from "./districts";

export const examinationsTable = pgTable("examinations", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => patientsTable.id),
  districtId: integer("district_id").notNull().references(() => districtsTable.id),
  examinedBy: text("examined_by").notNull(),
  designation: text("designation").notNull(),
  examDate: date("exam_date").notNull(),
  // Visual Acuity
  odUcva: text("od_ucva"),
  osUcva: text("os_ucva"),
  odBcva: text("od_bcva"),
  osBcva: text("os_bcva"),
  odPinhole: text("od_pinhole"),
  osPinhole: text("os_pinhole"),
  // Refraction OD
  odSphere: text("od_sphere"),
  odCylinder: text("od_cylinder"),
  odAxis: text("od_axis"),
  odAdd: text("od_add"),
  // Refraction OS
  osSphere: text("os_sphere"),
  osCylinder: text("os_cylinder"),
  osAxis: text("os_axis"),
  osAdd: text("os_add"),
  // Lens type
  lensType: text("lens_type", { enum: ["single_vision_distance", "single_vision_near", "bifocal", "progressive"] }),
  // IOP
  odIop: text("od_iop"),
  osIop: text("os_iop"),
  // Diagnosis
  diagnosis: text("diagnosis"),
  treatment: text("treatment"),
  remarks: text("remarks"),
  needsReferral: boolean("needs_referral").notNull().default(false),
  referralHospital: text("referral_hospital"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertExaminationSchema = createInsertSchema(examinationsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertExamination = z.infer<typeof insertExaminationSchema>;
export type Examination = typeof examinationsTable.$inferSelect;
