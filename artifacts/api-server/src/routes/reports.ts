import { Router } from "express";
import { db } from "@workspace/db";
import { districtsTable, patientsTable, examinationsTable, spectacleOrdersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/district-summary", async (req, res) => {
  try {
    const rows = await db
      .select({
        districtId: districtsTable.id,
        districtName: districtsTable.name,
        region: districtsTable.region,
        totalPatients: sql<number>`count(distinct ${patientsTable.id})`,
        totalScreened: sql<number>`count(distinct ${patientsTable.id})`,
        totalExamined: sql<number>`count(distinct ${examinationsTable.id})`,
        totalPrescribed: sql<number>`count(distinct case when ${patientsTable.status} in ('prescribed','delivered') then ${patientsTable.id} end)`,
        totalDelivered: sql<number>`count(distinct case when ${spectacleOrdersTable.status} = 'delivered' then ${spectacleOrdersTable.id} end)`,
        avgDeliveryDays: sql<number>`avg(extract(epoch from (${spectacleOrdersTable.deliveredAt} - ${spectacleOrdersTable.orderedAt})) / 86400)`,
      })
      .from(districtsTable)
      .leftJoin(patientsTable, eq(patientsTable.districtId, districtsTable.id))
      .leftJoin(examinationsTable, eq(examinationsTable.districtId, districtsTable.id))
      .leftJoin(spectacleOrdersTable, eq(spectacleOrdersTable.districtId, districtsTable.id))
      .groupBy(districtsTable.id)
      .orderBy(districtsTable.name);

    res.json(rows.map(r => {
      const totalPrescribed = Number(r.totalPrescribed);
      const totalDelivered = Number(r.totalDelivered);
      return {
        districtId: r.districtId,
        districtName: r.districtName,
        region: r.region,
        totalPatients: Number(r.totalPatients),
        totalScreened: Number(r.totalScreened),
        totalExamined: Number(r.totalExamined),
        totalPrescribed,
        totalDelivered,
        deliveryRate: totalPrescribed > 0 ? Math.round((totalDelivered / totalPrescribed) * 100) : 0,
        avgDeliveryDays: r.avgDeliveryDays ? Number(Number(r.avgDeliveryDays).toFixed(1)) : null,
      };
    }));
  } catch (err) {
    req.log.error({ err }, "Failed to get district summary report");
    res.status(500).json({ error: "internal_error", message: "Failed to get district summary report" });
  }
});

router.get("/monthly-trend", async (req, res) => {
  try {
    const months = parseInt(String(req.query.months ?? "6"));
    const result = await db.execute(sql`
      SELECT
        TO_CHAR(m, 'Mon YYYY') as month,
        COALESCE(COUNT(DISTINCT p.id), 0) as screened,
        COALESCE(COUNT(DISTINCT e.id), 0) as examined,
        COALESCE(COUNT(DISTINCT CASE WHEN p.status IN ('prescribed','delivered') THEN p.id END), 0) as prescribed,
        COALESCE(COUNT(DISTINCT CASE WHEN so.status = 'delivered' THEN so.id END), 0) as delivered
      FROM generate_series(
        DATE_TRUNC('month', NOW() - (${months - 1} || ' months')::interval),
        DATE_TRUNC('month', NOW()),
        '1 month'::interval
      ) AS m
      LEFT JOIN patients p ON DATE_TRUNC('month', p.created_at) = m
      LEFT JOIN examinations e ON DATE_TRUNC('month', e.created_at) = m
      LEFT JOIN spectacle_orders so ON DATE_TRUNC('month', so.ordered_at) = m
      GROUP BY m
      ORDER BY m
    `);

    res.json((result.rows as any[]).map(r => ({
      month: r.month,
      screened: Number(r.screened),
      examined: Number(r.examined),
      prescribed: Number(r.prescribed),
      delivered: Number(r.delivered),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get monthly trend");
    res.status(500).json({ error: "internal_error", message: "Failed to get monthly trend" });
  }
});

export default router;
