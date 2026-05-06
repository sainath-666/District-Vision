import { Router } from "express";
import { db } from "@workspace/db";
import { patientsTable, examinationsTable, spectacleOrdersTable, districtsTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";

const router = Router();

router.get("/summary", async (req, res) => {
  try {
    const [patientStats] = await db.select({
      totalPatients: sql<number>`count(*)`,
      totalScreened: sql<number>`count(*)`,
      totalExamined: sql<number>`count(distinct case when status in ('examined','prescribed','delivered') then id end)`,
      totalPrescribed: sql<number>`count(distinct case when status in ('prescribed','delivered') then id end)`,
    }).from(patientsTable);

    const [spectacleStats] = await db.select({
      totalSpectaclesDelivered: sql<number>`count(distinct case when status = 'delivered' then id end)`,
      avgDeliveryDays: sql<number>`avg(extract(epoch from (delivered_at - ordered_at)) / 86400)`,
    }).from(spectacleOrdersTable);

    const [districtStats] = await db.select({
      districtsActive: sql<number>`count(distinct case when status = 'active' then id end)`,
      totalDistricts: sql<number>`count(*)`,
    }).from(districtsTable);

    const totalDelivered = Number(spectacleStats.totalSpectaclesDelivered) || 0;
    const totalPrescribed = Number(patientStats.totalPrescribed) || 0;
    const deliveryRate = totalPrescribed > 0 ? Math.round((totalDelivered / totalPrescribed) * 100) : 0;

    // Recent activity (last 10 events)
    const recentPatients = await db.select({
      id: patientsTable.id,
      name: patientsTable.name,
      districtName: districtsTable.name,
      createdAt: patientsTable.createdAt,
    })
      .from(patientsTable)
      .innerJoin(districtsTable, eq(patientsTable.districtId, districtsTable.id))
      .orderBy(sql`${patientsTable.createdAt} DESC`)
      .limit(5);

    const recentDeliveries = await db.select({
      id: spectacleOrdersTable.id,
      patientName: patientsTable.name,
      districtName: districtsTable.name,
      deliveredAt: spectacleOrdersTable.deliveredAt,
    })
      .from(spectacleOrdersTable)
      .innerJoin(patientsTable, eq(spectacleOrdersTable.patientId, patientsTable.id))
      .innerJoin(districtsTable, eq(spectacleOrdersTable.districtId, districtsTable.id))
      .where(sql`${spectacleOrdersTable.status} = 'delivered'`)
      .orderBy(sql`${spectacleOrdersTable.deliveredAt} DESC`)
      .limit(5);

    const recentActivity = [
      ...recentPatients.map(p => ({
        id: p.id,
        type: "screening" as const,
        description: `${p.name} registered for vision screening`,
        districtName: p.districtName,
        createdAt: p.createdAt.toISOString(),
      })),
      ...recentDeliveries.map(d => ({
        id: d.id + 10000,
        type: "delivery" as const,
        description: `Spectacles delivered to ${d.patientName}`,
        districtName: d.districtName,
        createdAt: (d.deliveredAt ?? new Date()).toISOString(),
      })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    res.json({
      totalPatients: Number(patientStats.totalPatients),
      totalScreened: Number(patientStats.totalScreened),
      totalExamined: Number(patientStats.totalExamined),
      totalPrescribed: Number(patientStats.totalPrescribed),
      totalSpectaclesDelivered: totalDelivered,
      districtsActive: Number(districtStats.districtsActive),
      totalDistricts: Number(districtStats.totalDistricts),
      deliveryRate,
      avgDeliveryDays: spectacleStats.avgDeliveryDays != null ? Number(Number(spectacleStats.avgDeliveryDays).toFixed(1)) : 0,
      recentActivity,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard summary");
    res.status(500).json({ error: "internal_error", message: "Failed to get dashboard summary" });
  }
});

export default router;
