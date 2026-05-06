import { Layout } from "@/components/layout";
import { useGetDistrictSummaryReport, useGetMonthlyTrend } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { FileBarChart2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Reports() {
  const { data: districtData, isLoading: districtLoading } = useGetDistrictSummaryReport();
  const { data: trendData, isLoading: trendLoading } = useGetMonthlyTrend({ months: 6 });

  const totalPrescribed = districtData?.reduce((a, d) => a + d.totalPrescribed, 0) ?? 0;
  const totalDelivered = districtData?.reduce((a, d) => a + d.totalDelivered, 0) ?? 0;
  const overallDeliveryRate = totalPrescribed > 0 ? Math.round((totalDelivered / totalPrescribed) * 100) : 0;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Programme Reports</h1>
            <p className="text-muted-foreground mt-1">Evidence-driven data for government submission and policy decisions.</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>

        {/* Monthly Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Programme Trend (Last 6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            {trendLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={trendData ?? []} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="screened" name="Screened" fill="hsl(var(--chart-1))" radius={[2,2,0,0]} />
                  <Bar dataKey="examined" name="Examined" fill="hsl(var(--chart-2))" radius={[2,2,0,0]} />
                  <Bar dataKey="prescribed" name="Prescribed" fill="hsl(var(--chart-3))" radius={[2,2,0,0]} />
                  <Bar dataKey="delivered" name="Delivered" fill="hsl(var(--chart-4))" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* District Summary Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileBarChart2 className="w-5 h-5 text-primary" />
              District-wise Summary
            </CardTitle>
            <div className="text-sm text-muted-foreground">
              Overall delivery rate: <span className="font-bold text-foreground">{overallDeliveryRate}%</span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {districtLoading ? (
              <div className="p-6 space-y-3">
                {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-border bg-muted/40">
                    <tr>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">District</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Region</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Screened</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Examined</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Prescribed</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Delivered</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Delivery Rate</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Avg Days</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {districtData?.map((row) => (
                      <tr key={row.districtId} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-medium">{row.districtName}</td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{row.region}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{row.totalScreened.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{row.totalExamined.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{row.totalPrescribed.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{row.totalDelivered.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right">
                          <span className={`font-semibold ${row.deliveryRate >= 80 ? "text-emerald-600" : row.deliveryRate >= 50 ? "text-yellow-600" : "text-muted-foreground"}`}>
                            {row.deliveryRate}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-muted-foreground">
                          {row.avgDeliveryDays != null ? `${row.avgDeliveryDays}d` : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
