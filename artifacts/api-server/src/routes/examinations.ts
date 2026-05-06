import { Router } from "express";
import { db } from "@workspace/db";
import { examinationsTable, patientsTable, districtsTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import { CreateExaminationBody, UpdateExaminationBody } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page ?? "1"));
    const limit = parseInt(String(req.query.limit ?? "20"));
    const patientId = req.query.patientId ? parseInt(String(req.query.patientId)) : undefined;
    const districtId = req.query.districtId ? parseInt(String(req.query.districtId)) : undefined;
    const offset = (page - 1) * limit;

    const conditions: any[] = [];
    if (patientId) conditions.push(eq(examinationsTable.patientId, patientId));
    if (districtId) conditions.push(eq(examinationsTable.districtId, districtId));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [examinations, countResult] = await Promise.all([
      db.select({
        id: examinationsTable.id,
        patientId: examinationsTable.patientId,
        patientName: patientsTable.name,
        examinedBy: examinationsTable.examinedBy,
        designation: examinationsTable.designation,
        examDate: examinationsTable.examDate,
        districtId: examinationsTable.districtId,
        districtName: districtsTable.name,
        odUcva: examinationsTable.odUcva,
        osUcva: examinationsTable.osUcva,
        odBcva: examinationsTable.odBcva,
        osBcva: examinationsTable.osBcva,
        odPinhole: examinationsTable.odPinhole,
        osPinhole: examinationsTable.osPinhole,
        odSphere: examinationsTable.odSphere,
        odCylinder: examinationsTable.odCylinder,
        odAxis: examinationsTable.odAxis,
        odAdd: examinationsTable.odAdd,
        osSphere: examinationsTable.osSphere,
        osCylinder: examinationsTable.osCylinder,
        osAxis: examinationsTable.osAxis,
        osAdd: examinationsTable.osAdd,
        lensType: examinationsTable.lensType,
        odIop: examinationsTable.odIop,
        osIop: examinationsTable.osIop,
        diagnosis: examinationsTable.diagnosis,
        treatment: examinationsTable.treatment,
        remarks: examinationsTable.remarks,
        needsReferral: examinationsTable.needsReferral,
        referralHospital: examinationsTable.referralHospital,
        createdAt: examinationsTable.createdAt,
      })
        .from(examinationsTable)
        .innerJoin(patientsTable, eq(examinationsTable.patientId, patientsTable.id))
        .innerJoin(districtsTable, eq(examinationsTable.districtId, districtsTable.id))
        .where(whereClause)
        .orderBy(sql`${examinationsTable.createdAt} DESC`)
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` })
        .from(examinationsTable)
        .where(whereClause),
    ]);

    res.json({
      data: examinations,
      total: Number(countResult[0].count),
      page,
      limit,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to list examinations");
    res.status(500).json({ error: "internal_error", message: "Failed to list examinations" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parsed = CreateExaminationBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "validation_error", message: parsed.error.message });
    }

    const [patient] = await db.select({ districtId: patientsTable.districtId })
      .from(patientsTable)
      .where(eq(patientsTable.id, parsed.data.patientId));

    if (!patient) {
      return res.status(404).json({ error: "not_found", message: "Patient not found" });
    }

    const [exam] = await db.insert(examinationsTable).values({
      ...parsed.data,
      districtId: patient.districtId,
    }).returning();

    // Update patient status to examined
    await db.update(patientsTable)
      .set({ status: "examined" })
      .where(eq(patientsTable.id, parsed.data.patientId));

    const [result] = await db.select({
      id: examinationsTable.id,
      patientId: examinationsTable.patientId,
      patientName: patientsTable.name,
      examinedBy: examinationsTable.examinedBy,
      designation: examinationsTable.designation,
      examDate: examinationsTable.examDate,
      districtId: examinationsTable.districtId,
      districtName: districtsTable.name,
      odUcva: examinationsTable.odUcva,
      osUcva: examinationsTable.osUcva,
      odBcva: examinationsTable.odBcva,
      osBcva: examinationsTable.osBcva,
      odPinhole: examinationsTable.odPinhole,
      osPinhole: examinationsTable.osPinhole,
      odSphere: examinationsTable.odSphere,
      odCylinder: examinationsTable.odCylinder,
      odAxis: examinationsTable.odAxis,
      odAdd: examinationsTable.odAdd,
      osSphere: examinationsTable.osSphere,
      osCylinder: examinationsTable.osCylinder,
      osAxis: examinationsTable.osAxis,
      osAdd: examinationsTable.osAdd,
      lensType: examinationsTable.lensType,
      odIop: examinationsTable.odIop,
      osIop: examinationsTable.osIop,
      diagnosis: examinationsTable.diagnosis,
      treatment: examinationsTable.treatment,
      remarks: examinationsTable.remarks,
      needsReferral: examinationsTable.needsReferral,
      referralHospital: examinationsTable.referralHospital,
      createdAt: examinationsTable.createdAt,
    })
      .from(examinationsTable)
      .innerJoin(patientsTable, eq(examinationsTable.patientId, patientsTable.id))
      .innerJoin(districtsTable, eq(examinationsTable.districtId, districtsTable.id))
      .where(eq(examinationsTable.id, exam.id));

    res.status(201).json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to create examination");
    res.status(500).json({ error: "internal_error", message: "Failed to create examination" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "invalid_id", message: "Invalid examination ID" });
    }

    const [exam] = await db.select({
      id: examinationsTable.id,
      patientId: examinationsTable.patientId,
      patientName: patientsTable.name,
      examinedBy: examinationsTable.examinedBy,
      designation: examinationsTable.designation,
      examDate: examinationsTable.examDate,
      districtId: examinationsTable.districtId,
      districtName: districtsTable.name,
      odUcva: examinationsTable.odUcva,
      osUcva: examinationsTable.osUcva,
      odBcva: examinationsTable.odBcva,
      osBcva: examinationsTable.osBcva,
      odPinhole: examinationsTable.odPinhole,
      osPinhole: examinationsTable.osPinhole,
      odSphere: examinationsTable.odSphere,
      odCylinder: examinationsTable.odCylinder,
      odAxis: examinationsTable.odAxis,
      odAdd: examinationsTable.odAdd,
      osSphere: examinationsTable.osSphere,
      osCylinder: examinationsTable.osCylinder,
      osAxis: examinationsTable.osAxis,
      osAdd: examinationsTable.osAdd,
      lensType: examinationsTable.lensType,
      odIop: examinationsTable.odIop,
      osIop: examinationsTable.osIop,
      diagnosis: examinationsTable.diagnosis,
      treatment: examinationsTable.treatment,
      remarks: examinationsTable.remarks,
      needsReferral: examinationsTable.needsReferral,
      referralHospital: examinationsTable.referralHospital,
      createdAt: examinationsTable.createdAt,
    })
      .from(examinationsTable)
      .innerJoin(patientsTable, eq(examinationsTable.patientId, patientsTable.id))
      .innerJoin(districtsTable, eq(examinationsTable.districtId, districtsTable.id))
      .where(eq(examinationsTable.id, id));

    if (!exam) {
      return res.status(404).json({ error: "not_found", message: "Examination not found" });
    }

    res.json(exam);
  } catch (err) {
    req.log.error({ err }, "Failed to get examination");
    res.status(500).json({ error: "internal_error", message: "Failed to get examination" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "invalid_id", message: "Invalid examination ID" });
    }

    const parsed = UpdateExaminationBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "validation_error", message: parsed.error.message });
    }

    await db.update(examinationsTable).set(parsed.data).where(eq(examinationsTable.id, id));

    const [result] = await db.select({
      id: examinationsTable.id,
      patientId: examinationsTable.patientId,
      patientName: patientsTable.name,
      examinedBy: examinationsTable.examinedBy,
      designation: examinationsTable.designation,
      examDate: examinationsTable.examDate,
      districtId: examinationsTable.districtId,
      districtName: districtsTable.name,
      odUcva: examinationsTable.odUcva,
      osUcva: examinationsTable.osUcva,
      odBcva: examinationsTable.odBcva,
      osBcva: examinationsTable.osBcva,
      odPinhole: examinationsTable.odPinhole,
      osPinhole: examinationsTable.osPinhole,
      odSphere: examinationsTable.odSphere,
      odCylinder: examinationsTable.odCylinder,
      odAxis: examinationsTable.odAxis,
      odAdd: examinationsTable.odAdd,
      osSphere: examinationsTable.osSphere,
      osCylinder: examinationsTable.osCylinder,
      osAxis: examinationsTable.osAxis,
      osAdd: examinationsTable.osAdd,
      lensType: examinationsTable.lensType,
      odIop: examinationsTable.odIop,
      osIop: examinationsTable.osIop,
      diagnosis: examinationsTable.diagnosis,
      treatment: examinationsTable.treatment,
      remarks: examinationsTable.remarks,
      needsReferral: examinationsTable.needsReferral,
      referralHospital: examinationsTable.referralHospital,
      createdAt: examinationsTable.createdAt,
    })
      .from(examinationsTable)
      .innerJoin(patientsTable, eq(examinationsTable.patientId, patientsTable.id))
      .innerJoin(districtsTable, eq(examinationsTable.districtId, districtsTable.id))
      .where(eq(examinationsTable.id, id));

    if (!result) {
      return res.status(404).json({ error: "not_found", message: "Examination not found" });
    }

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to update examination");
    res.status(500).json({ error: "internal_error", message: "Failed to update examination" });
  }
});

export default router;
