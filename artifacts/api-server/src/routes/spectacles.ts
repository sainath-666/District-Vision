import { Router } from "express";
import { db } from "@workspace/db";
import { spectacleOrdersTable, patientsTable, districtsTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import { CreateSpectacleOrderBody, UpdateSpectacleOrderBody } from "@workspace/api-zod";

const router = Router();

function generateOrderCode(): string {
  const prefix = "SO";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

const spectacleSelect = {
  id: spectacleOrdersTable.id,
  orderCode: spectacleOrdersTable.orderCode,
  patientId: spectacleOrdersTable.patientId,
  patientName: patientsTable.name,
  examinationId: spectacleOrdersTable.examinationId,
  districtId: spectacleOrdersTable.districtId,
  districtName: districtsTable.name,
  lensType: spectacleOrdersTable.lensType,
  status: spectacleOrdersTable.status,
  orderedAt: spectacleOrdersTable.orderedAt,
  expectedDelivery: spectacleOrdersTable.expectedDelivery,
  deliveredAt: spectacleOrdersTable.deliveredAt,
  smsAlertSent: spectacleOrdersTable.smsAlertSent,
  remarks: spectacleOrdersTable.remarks,
};

function calcDeliveryDays(order: any) {
  const deliveryDays = order.deliveredAt
    ? Math.floor((new Date(order.deliveredAt).getTime() - new Date(order.orderedAt).getTime()) / (1000 * 60 * 60 * 24))
    : null;
  return { ...order, deliveryDays };
}

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page ?? "1"));
    const limit = parseInt(String(req.query.limit ?? "20"));
    const districtId = req.query.districtId ? parseInt(String(req.query.districtId)) : undefined;
    const status = req.query.status as string | undefined;
    const offset = (page - 1) * limit;

    const conditions: any[] = [];
    if (districtId) conditions.push(eq(spectacleOrdersTable.districtId, districtId));
    if (status) conditions.push(eq(spectacleOrdersTable.status, status as any));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [orders, countResult] = await Promise.all([
      db.select(spectacleSelect)
        .from(spectacleOrdersTable)
        .innerJoin(patientsTable, eq(spectacleOrdersTable.patientId, patientsTable.id))
        .innerJoin(districtsTable, eq(spectacleOrdersTable.districtId, districtsTable.id))
        .where(whereClause)
        .orderBy(sql`${spectacleOrdersTable.orderedAt} DESC`)
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` })
        .from(spectacleOrdersTable)
        .where(whereClause),
    ]);

    res.json({
      data: orders.map(calcDeliveryDays),
      total: Number(countResult[0].count),
      page,
      limit,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to list spectacle orders");
    res.status(500).json({ error: "internal_error", message: "Failed to list spectacle orders" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parsed = CreateSpectacleOrderBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "validation_error", message: parsed.error.message });
    }

    const [patient] = await db.select({ districtId: patientsTable.districtId })
      .from(patientsTable)
      .where(eq(patientsTable.id, parsed.data.patientId));

    if (!patient) {
      return res.status(404).json({ error: "not_found", message: "Patient not found" });
    }

    // Calculate expected delivery date (21 days from now)
    const expectedDelivery = new Date();
    expectedDelivery.setDate(expectedDelivery.getDate() + 21);

    const [order] = await db.insert(spectacleOrdersTable).values({
      ...parsed.data,
      districtId: patient.districtId,
      orderCode: generateOrderCode(),
      expectedDelivery: expectedDelivery.toISOString().split('T')[0],
    }).returning();

    // Update patient status to prescribed
    await db.update(patientsTable)
      .set({ status: "prescribed" })
      .where(eq(patientsTable.id, parsed.data.patientId));

    const [result] = await db.select(spectacleSelect)
      .from(spectacleOrdersTable)
      .innerJoin(patientsTable, eq(spectacleOrdersTable.patientId, patientsTable.id))
      .innerJoin(districtsTable, eq(spectacleOrdersTable.districtId, districtsTable.id))
      .where(eq(spectacleOrdersTable.id, order.id));

    res.status(201).json(calcDeliveryDays(result));
  } catch (err) {
    req.log.error({ err }, "Failed to create spectacle order");
    res.status(500).json({ error: "internal_error", message: "Failed to create spectacle order" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "invalid_id", message: "Invalid order ID" });
    }

    const [order] = await db.select(spectacleSelect)
      .from(spectacleOrdersTable)
      .innerJoin(patientsTable, eq(spectacleOrdersTable.patientId, patientsTable.id))
      .innerJoin(districtsTable, eq(spectacleOrdersTable.districtId, districtsTable.id))
      .where(eq(spectacleOrdersTable.id, id));

    if (!order) {
      return res.status(404).json({ error: "not_found", message: "Spectacle order not found" });
    }

    res.json(calcDeliveryDays(order));
  } catch (err) {
    req.log.error({ err }, "Failed to get spectacle order");
    res.status(500).json({ error: "internal_error", message: "Failed to get spectacle order" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "invalid_id", message: "Invalid order ID" });
    }

    const parsed = UpdateSpectacleOrderBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "validation_error", message: parsed.error.message });
    }

    await db.update(spectacleOrdersTable).set(parsed.data).where(eq(spectacleOrdersTable.id, id));

    // If delivered, update patient status
    if (parsed.data.status === "delivered") {
      const [order] = await db.select({ patientId: spectacleOrdersTable.patientId })
        .from(spectacleOrdersTable)
        .where(eq(spectacleOrdersTable.id, id));
      if (order) {
        await db.update(patientsTable)
          .set({ status: "delivered" })
          .where(eq(patientsTable.id, order.patientId));
      }
    }

    const [result] = await db.select(spectacleSelect)
      .from(spectacleOrdersTable)
      .innerJoin(patientsTable, eq(spectacleOrdersTable.patientId, patientsTable.id))
      .innerJoin(districtsTable, eq(spectacleOrdersTable.districtId, districtsTable.id))
      .where(eq(spectacleOrdersTable.id, id));

    if (!result) {
      return res.status(404).json({ error: "not_found", message: "Spectacle order not found" });
    }

    res.json(calcDeliveryDays(result));
  } catch (err) {
    req.log.error({ err }, "Failed to update spectacle order");
    res.status(500).json({ error: "internal_error", message: "Failed to update spectacle order" });
  }
});

export default router;
