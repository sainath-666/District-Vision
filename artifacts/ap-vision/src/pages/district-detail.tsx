import { Layout } from "@/components/layout";
import { useGetDistrict } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Users, Eye, Glasses, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function DistrictDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id);
  const { data: district, isLoading } = useGetDistrict(id, { query: { enabled: !!id } });

  if (isLoading) return (
    <Layout>
      <div className="max-w-5xl space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </Layout>
  );

  if (!district) return (
    <Layout>
      <div className="max-w-5xl">
        <Link href="/districts"><Button variant="ghost" className="gap-2 mb-6"><ArrowLeft className="w-4 h-4" />Back</Button></Link>
        <div className="text-center py-16 text-muted-foreground">District not found.</div>
      </div>
    </Layout>
  );

  const deliveryRate = district.totalPrescribed > 0
    ? Math.round((district.totalDelivered / district.totalPrescribed) * 100)
    : 0;

  return (
    <Layout>
      <div className="max-w-5xl space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/districts"><Button variant="ghost" size="sm" className="gap-2"><ArrowLeft className="w-4 h-4" />Districts</Button></Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">{district.name}</span>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold">{district.name}</h1>
                <p className="text-muted-foreground">{district.region} • Pop: {(district.population / 1000000).toFixed(2)}M</p>
              </div>
              <Badge className="capitalize" variant={district.status === "active" ? "default" : "secondary"}>
                {district.status}
              </Badge>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatBox icon={Users} label="Screened" value={district.totalScreened} color="text-blue-500" />
              <StatBox icon={Eye} label="Examined" value={district.totalExamined} color="text-indigo-500" />
              <StatBox icon={Glasses} label="Prescribed" value={district.totalPrescribed} color="text-amber-500" />
              <StatBox icon={TrendingUp} label="Delivered" value={district.totalDelivered} color="text-emerald-500" note={`${deliveryRate}% rate`} />
            </div>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        {district.monthlyTrend?.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Monthly Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={district.monthlyTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="screened" name="Screened" fill="hsl(var(--chart-1))" radius={[2,2,0,0]} />
                  <Bar dataKey="examined" name="Examined" fill="hsl(var(--chart-2))" radius={[2,2,0,0]} />
                  <Bar dataKey="delivered" name="Delivered" fill="hsl(var(--chart-4))" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Recent Patients */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Patients</CardTitle>
            <Link href={`/patients?districtId=${id}`}>
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {district.recentPatients?.length ? (
              <div className="divide-y divide-border">
                {district.recentPatients.map((p: any) => (
                  <div key={p.id} className="p-4 flex items-center justify-between hover:bg-muted/20">
                    <div>
                      <Link href={`/patients/${p.id}`} className="font-medium hover:underline">{p.name}</Link>
                      <div className="text-xs text-muted-foreground mt-0.5">{p.patientCode} — {p.age}y / {p.gender}</div>
                    </div>
                    <Badge variant="outline" className="capitalize text-xs">{p.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">No patients yet in this district.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function StatBox({ icon: Icon, label, value, color, note }: { icon: any; label: string; value: number; color: string; note?: string }) {
  return (
    <div className="bg-muted/30 rounded-xl p-4 flex flex-col gap-2">
      <div className={`${color}`}><Icon className="w-5 h-5" /></div>
      <div className="text-2xl font-bold tabular-nums">{value.toLocaleString()}</div>
      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</div>
      {note && <div className="text-xs text-muted-foreground">{note}</div>}
    </div>
  );
}
