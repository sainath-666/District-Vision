import { Router } from "express";
import { db } from "@workspace/db";
import { districtsTable, patientsTable, examinationsTable, spectacleOrdersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const districts = await db
      .select({
        id: districtsTable.id,
        name: districtsTable.name,
        region: districtsTable.region,
        population: districtsTable.population,
        status: districtsTable.status,
        totalScreened: sql<number>`count(distinct ${patientsTable.id})`.as("total_screened"),
        totalExamined: sql<number>`count(distinct ${examinationsTable.id})`.as("total_examined"),
        totalPrescribed: sql<number>`count(distinct case when ${patientsTable.status} in ('prescribed','delivered') then ${patientsTable.id} end)`.as("total_prescribed"),
        totalDelivered: sql<number>`count(distinct case when ${spectacleOrdersTable.status} = 'delivered' then ${spectacleOrdersTable.id} end)`.as("total_delivered"),
      })
      .from(districtsTable)
      .leftJoin(patientsTable, eq(patientsTable.districtId, districtsTable.id))
      .leftJoin(examinationsTable, eq(examinationsTable.districtId, districtsTable.id))
      .leftJoin(spectacleOrdersTable, eq(spectacleOrdersTable.districtId, districtsTable.id))
      .groupBy(districtsTable.id)
      .orderBy(districtsTable.name);

    res.json(districts.map(d => ({
      ...d,
      totalScreened: Number(d.totalScreened),
      totalExamined: Number(d.totalExamined),
      totalPrescribed: Number(d.totalPrescribed),
      totalDelivered: Number(d.totalDelivered),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list districts");
    res.status(500).json({ error: "internal_error", message: "Failed to list districts" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "invalid_id", message: "Invalid district ID" });
    }

    const [district] = await db
      .select({
        id: districtsTable.id,
        name: districtsTable.name,
        region: districtsTable.region,
        population: districtsTable.population,
        status: districtsTable.status,
        totalScreened: sql<number>`count(distinct ${patientsTable.id})`.as("total_screened"),
        totalExamined: sql<number>`count(distinct ${examinationsTable.id})`.as("total_examined"),
        totalPrescribed: sql<number>`count(distinct case when ${patientsTable.status} in ('prescribed','delivered') then ${patientsTable.id} end)`.as("total_prescribed"),
        totalDelivered: sql<number>`count(distinct case when ${spectacleOrdersTable.status} = 'delivered' then ${spectacleOrdersTable.id} end)`.as("total_delivered"),
      })
      .from(districtsTable)
      .leftJoin(patientsTable, eq(patientsTable.districtId, districtsTable.id))
      .leftJoin(examinationsTable, eq(examinationsTable.districtId, districtsTable.id))
      .leftJoin(spectacleOrdersTable, eq(spectacleOrdersTable.districtId, districtsTable.id))
      .where(eq(districtsTable.id, id))
      .groupBy(districtsTable.id);

    if (!district) {
      return res.status(404).json({ error: "not_found", message: "District not found" });
    }

    // Monthly trend for last 6 months
    const monthlyTrend = await db.execute(sql`
      SELECT
        TO_CHAR(DATE_TRUNC('month', p.created_at), 'Mon YYYY') as month,
        COUNT(DISTINCT p.id) as screened,
        COUNT(DISTINCT e.id) as examined,
        COUNT(DISTINCT CASE WHEN p.status IN ('prescribed','delivered') THEN p.id END) as prescribed,
        COUNT(DISTINCT CASE WHEN so.status = 'delivered' THEN so.id END) as delivered
      FROM generate_series(
        DATE_TRUNC('month', NOW() - INTERVAL '5 months'),
        DATE_TRUNC('month', NOW()),
        '1 month'::interval
      ) AS m
      LEFT JOIN patients p ON DATE_TRUNC('month', p.created_at) = m AND p.district_id = ${id}
      LEFT JOIN examinations e ON DATE_TRUNC('month', e.created_at) = m AND e.district_id = ${id}
      LEFT JOIN spectacle_orders so ON DATE_TRUNC('month', so.ordered_at) = m AND so.district_id = ${id}
      GROUP BY m
      ORDER BY m
    `);

    // Recent patients (last 5)
    const recentPatients = await db
      .select({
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
      .where(eq(patientsTable.districtId, id))
      .orderBy(sql`${patientsTable.createdAt} DESC`)
      .limit(5);

    res.json({
      ...district,
      totalScreened: Number(district.totalScreened),
      totalExamined: Number(district.totalExamined),
      totalPrescribed: Number(district.totalPrescribed),
      totalDelivered: Number(district.totalDelivered),
      monthlyTrend: (monthlyTrend.rows as any[]).map(r => ({
        month: r.month,
        screened: Number(r.screened),
        examined: Number(r.examined),
        prescribed: Number(r.prescribed),
        delivered: Number(r.delivered),
      })),
      recentPatients,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get district");
    res.status(500).json({ error: "internal_error", message: "Failed to get district" });
  }
});

export default router;
