import { Layout } from "@/components/layout";
import { useListSpectacleOrders } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { CheckCircle2, Clock, Truck, Factory } from "lucide-react";

const statusConfig: Record<string, { label: string; icon: any; className: string }> = {
  pending:       { label: "Pending",       icon: Clock,       className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  manufacturing: { label: "Manufacturing", icon: Factory,     className: "bg-blue-50 text-blue-700 border-blue-200" },
  dispatched:    { label: "Dispatched",    icon: Truck,       className: "bg-purple-50 text-purple-700 border-purple-200" },
  delivered:     { label: "Delivered",     icon: CheckCircle2,className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

const STATUSES = ["pending", "manufacturing", "dispatched", "delivered"];

export default function Spectacles() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const { data, isLoading } = useListSpectacleOrders({ page, limit: 20, status: status as any });

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Spectacle Orders</h1>
          <p className="text-muted-foreground mt-1">Track manufacturing, dispatch, and delivery of all spectacle orders.</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant={!status ? "default" : "outline"}
            size="sm"
            onClick={() => { setStatus(undefined); setPage(1); }}
          >
            All
          </Button>
          {STATUSES.map(s => {
            const cfg = statusConfig[s];
            const Icon = cfg.icon;
            return (
              <Button
                key={s}
                variant={status === s ? "default" : "outline"}
                size="sm"
                className="gap-1.5"
                onClick={() => { setStatus(s); setPage(1); }}
              >
                <Icon className="w-3.5 h-3.5" />
                {cfg.label}
              </Button>
            );
          })}
        </div>

        <Card>
          <div className="divide-y divide-border">
            {isLoading ? (
              <div className="p-4 space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
              </div>
            ) : (
              <>
                {data?.data.map((order) => {
                  const cfg = statusConfig[order.status];
                  const Icon = cfg.icon;
                  const ordered = new Date(order.orderedAt);
                  const daysAgo = Math.floor((Date.now() - ordered.getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={order.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-lg">{order.patientName}</span>
                          <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">{order.orderCode}</span>
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <span>{order.districtName}</span>
                          <span>•</span>
                          <span className="capitalize">{order.lensType.replace(/_/g, " ")}</span>
                          <span>•</span>
                          <span>Ordered {daysAgo}d ago</span>
                          {order.deliveryDays !== null && order.deliveryDays !== undefined && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-600 font-medium">Delivered in {order.deliveryDays} days</span>
                            </>
                          )}
                          {order.expectedDelivery && order.status !== "delivered" && (
                            <>
                              <span>•</span>
                              <span>Expected: {order.expectedDelivery}</span>
                            </>
                          )}
                        </div>
                        {order.smsAlertSent && (
                          <div className="text-xs text-muted-foreground">SMS alert sent</div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${cfg.className}`}>
                          <Icon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                        <Link href={`/spectacles/${order.id}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
                {!data?.data.length && (
                  <div className="p-12 text-center text-muted-foreground">No spectacle orders found.</div>
                )}
              </>
            )}
          </div>
          {data && data.total > 0 && (
            <div className="p-4 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
              <div>Showing {data.data.length} of {data.total} orders</div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</Button>
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(data.total / data.limit)}>Next</Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
}
