import { Router } from "express";
import { db } from "@workspace/db";
import { patientsTable, districtsTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import { CreatePatientBody, UpdatePatientBody } from "@workspace/api-zod";

const router = Router();

function generatePatientCode(): string {
  const prefix = "AP";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page ?? "1"));
    const limit = parseInt(String(req.query.limit ?? "20"));
    const districtId = req.query.districtId ? parseInt(String(req.query.districtId)) : undefined;
    const status = req.query.status as string | undefined;
    const offset = (page - 1) * limit;

    const conditions: any[] = [];
    if (districtId) conditions.push(eq(patientsTable.districtId, districtId));
    if (status) conditions.push(eq(patientsTable.status, status as any));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [patients, countResult] = await Promise.all([
      db.select({
        id: patientsTable.id,
        patientCode: patientsTable.patientCode,
        name: patientsTable.name,
        age: patientsTable.age,
        gender: patientsTable.gender,
        phone: patientsTable.phone,
        address: patientsTable.address,
        districtId: patientsTable.districtId,
        districtName: districtsTable.name,
        status: patientsTable.status,
        referredBy: patientsTable.referredBy,
        hasDiabetes: patientsTable.hasDiabetes,
        hasHypertension: patientsTable.hasHypertension,
        createdAt: patientsTable.createdAt,
        updatedAt: patientsTable.updatedAt,
      })
        .from(patientsTable)
        .innerJoin(districtsTable, eq(patientsTable.districtId, districtsTable.id))
        .where(whereClause)
        .orderBy(sql`${patientsTable.createdAt} DESC`)
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` })
        .from(patientsTable)
        .where(whereClause),
    ]);

    res.json({
      data: patients,
      total: Number(countResult[0].count),
      page,
      limit,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to list patients");
    res.status(500).json({ error: "internal_error", message: "Failed to list patients" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parsed = CreatePatientBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "validation_error", message: parsed.error.message });
    }

    const [patient] = await db.insert(patientsTable).values({
      ...parsed.data,
      patientCode: generatePatientCode(),
    }).returning();

    const [result] = await db.select({
      id: patientsTable.id,
      patientCode: patientsTable.patientCode,
      name: patientsTable.name,
      age: patientsTable.age,
      gender: patientsTable.gender,
      phone: patientsTable.phone,
      address: patientsTable.address,
      districtId: patientsTable.districtId,
      districtName: districtsTable.name,
      status: patientsTable.status,
      referredBy: patientsTable.referredBy,
      hasDiabetes: patientsTable.hasDiabetes,
      hasHypertension: patientsTable.hasHypertension,
      createdAt: patientsTable.createdAt,
      updatedAt: patientsTable.updatedAt,
    })
      .from(patientsTable)
      .innerJoin(districtsTable, eq(patientsTable.districtId, districtsTable.id))
      .where(eq(patientsTable.id, patient.id));

    res.status(201).json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to create patient");
    res.status(500).json({ error: "internal_error", message: "Failed to create patient" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "invalid_id", message: "Invalid patient ID" });
    }

    const [patient] = await db.select({
      id: patientsTable.id,
      patientCode: patientsTable.patientCode,
      name: patientsTable.name,
      age: patientsTable.age,
      gender: patientsTable.gender,
      phone: patientsTable.phone,
      address: patientsTable.address,
      districtId: patientsTable.districtId,
      districtName: districtsTable.name,
      status: patientsTable.status,
      referredBy: patientsTable.referredBy,
      hasDiabetes: patientsTable.hasDiabetes,
      hasHypertension: patientsTable.hasHypertension,
      createdAt: patientsTable.createdAt,
      updatedAt: patientsTable.updatedAt,
    })
      .from(patientsTable)
      .innerJoin(districtsTable, eq(patientsTable.districtId, districtsTable.id))
      .where(eq(patientsTable.id, id));

    if (!patient) {
      return res.status(404).json({ error: "not_found", message: "Patient not found" });
    }

    res.json(patient);
  } catch (err) {
    req.log.error({ err }, "Failed to get patient");
    res.status(500).json({ error: "internal_error", message: "Failed to get patient" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "invalid_id", message: "Invalid patient ID" });
    }

    const parsed = UpdatePatientBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "validation_error", message: parsed.error.message });
    }

    await db.update(patientsTable).set(parsed.data).where(eq(patientsTable.id, id));

    const [patient] = await db.select({
      id: patientsTable.id,
      patientCode: patientsTable.patientCode,
      name: patientsTable.name,
      age: patientsTable.age,
      gender: patientsTable.gender,
      phone: patientsTable.phone,
      address: patientsTable.address,
      districtId: patientsTable.districtId,
      districtName: districtsTable.name,
      status: patientsTable.status,
      referredBy: patientsTable.referredBy,
      hasDiabetes: patientsTable.hasDiabetes,
      hasHypertension: patientsTable.hasHypertension,
      createdAt: patientsTable.createdAt,
      updatedAt: patientsTable.updatedAt,
    })
      .from(patientsTable)
      .innerJoin(districtsTable, eq(patientsTable.districtId, districtsTable.id))
      .where(eq(patientsTable.id, id));

    if (!patient) {
      return res.status(404).json({ error: "not_found", message: "Patient not found" });
    }

    res.json(patient);
  } catch (err) {
    req.log.error({ err }, "Failed to update patient");
    res.status(500).json({ error: "internal_error", message: "Failed to update patient" });
  }
});

export default router;
