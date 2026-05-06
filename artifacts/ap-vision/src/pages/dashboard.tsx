import { Layout } from "@/components/layout";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Eye, Glasses, Map, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data, isLoading } = useGetDashboardSummary();

  return (
    <Layout>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Command Center</h1>
          <div className="text-sm text-muted-foreground">
            Andhra Pradesh Vision Outreach
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Screened" value={data?.totalScreened} icon={Users} color="text-blue-500" />
              <StatCard title="Examined" value={data?.totalExamined} icon={Eye} color="text-indigo-500" />
              <StatCard title="Spectacles Delivered" value={data?.totalSpectaclesDelivered} icon={Glasses} color="text-primary" />
              <StatCard title="Active Districts" value={data?.districtsActive} icon={Map} color="text-emerald-500" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="col-span-2">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data?.recentActivity?.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                        <div className="w-2 h-2 mt-2 rounded-full bg-primary" />
                        <div>
                          <p className="font-medium">{activity.description}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <span className="uppercase font-semibold tracking-wider text-[10px]">{activity.type}</span>
                            <span>•</span>
                            <span>{activity.districtName}</span>
                            <span>•</span>
                            <span>{new Date(activity.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {!data?.recentActivity?.length && (
                      <div className="text-center py-8 text-muted-foreground">No recent activity</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Delivery Performance</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <div className="relative w-40 h-40 flex items-center justify-center rounded-full border-8 border-primary/20">
                    <div className="absolute inset-0 rounded-full border-8 border-primary border-t-transparent -rotate-45" />
                    <div className="text-center">
                      <div className="text-4xl font-bold">{data?.deliveryRate}%</div>
                      <div className="text-xs text-muted-foreground mt-1 tracking-widest uppercase">Success Rate</div>
                    </div>
                  </div>
                  <div className="mt-8 flex items-center gap-2 text-sm font-medium text-emerald-500 bg-emerald-500/10 px-4 py-2 rounded-full">
                    <CheckCircle2 className="w-4 h-4" />
                    Avg {data?.avgDeliveryDays} days delivery
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{value?.toLocaleString() || 0}</p>
          </div>
          <div className={`p-4 bg-muted rounded-xl ${color}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}