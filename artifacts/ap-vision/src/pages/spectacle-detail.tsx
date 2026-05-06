import { Layout } from "@/components/layout";
import { useGetSpectacleOrder, useUpdateSpectacleOrder } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CheckCircle2, Clock, Truck, Factory, Package } from "lucide-react";
import { useState } from "react";

const statusSteps = [
  { key: "pending",       label: "Order Placed",    icon: Clock },
  { key: "manufacturing", label: "Manufacturing",   icon: Factory },
  { key: "dispatched",    label: "Dispatched",      icon: Truck },
  { key: "delivered",     label: "Delivered",       icon: CheckCircle2 },
];

export default function SpectacleDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id);
  const { data: order, isLoading, refetch } = useGetSpectacleOrder(id, { query: { enabled: !!id } });
  const updateOrder = useUpdateSpectacleOrder();
  const [updating, setUpdating] = useState(false);

  const handleAdvanceStatus = async () => {
    if (!order) return;
    const steps = ["pending", "manufacturing", "dispatched", "delivered"];
    const currentIdx = steps.indexOf(order.status);
    if (currentIdx >= steps.length - 1) return;
    const nextStatus = steps[currentIdx + 1] as any;
    setUpdating(true);
    await updateOrder.mutateAsync({
      id,
      data: {
        status: nextStatus,
        deliveredAt: nextStatus === "delivered" ? new Date().toISOString() : undefined,
        smsAlertSent: order.smsAlertSent,
      }
    });
    await refetch();
    setUpdating(false);
  };

  if (isLoading) return (
    <Layout>
      <div className="max-w-3xl space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    </Layout>
  );

  if (!order) return (
    <Layout>
      <div className="max-w-3xl">
        <Link href="/spectacles"><Button variant="ghost" className="gap-2 mb-6"><ArrowLeft className="w-4 h-4" />Back</Button></Link>
        <div className="text-center py-16 text-muted-foreground">Order not found.</div>
      </div>
    </Layout>
  );

  const currentStepIdx = statusSteps.findIndex(s => s.key === order.status);

  return (
    <Layout>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/spectacles"><Button variant="ghost" size="sm" className="gap-2"><ArrowLeft className="w-4 h-4" />Spectacles</Button></Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium font-mono text-sm">{order.orderCode}</span>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">
                  <Link href={`/patients/${order.patientId}`} className="hover:underline">{order.patientName}</Link>
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{order.districtName} — <span className="capitalize">{order.lensType.replace(/_/g, " ")}</span></p>
              </div>
              <Package className="w-6 h-6 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Status Timeline */}
            <div className="flex items-center gap-0">
              {statusSteps.map((step, idx) => {
                const Icon = step.icon;
                const done = idx <= currentStepIdx;
                const current = idx === currentStepIdx;
                return (
                  <div key={step.key} className="flex items-center flex-1 last:flex-none">
                    <div className={`flex flex-col items-center gap-1 ${done ? "text-primary" : "text-muted-foreground/40"}`}>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${current ? "border-primary bg-primary text-primary-foreground" : done ? "border-primary/60 bg-primary/10" : "border-muted bg-muted/20"}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-medium text-center leading-tight">{step.label}</span>
                    </div>
                    {idx < statusSteps.length - 1 && (
                      <div className={`flex-1 h-0.5 mb-5 mx-1 ${idx < currentStepIdx ? "bg-primary/60" : "bg-muted"}`} />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/40 rounded-lg px-3 py-2">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Order Date</div>
                <div className="font-medium text-sm">{new Date(order.orderedAt).toLocaleDateString()}</div>
              </div>
              {order.expectedDelivery && (
                <div className="bg-muted/40 rounded-lg px-3 py-2">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Expected Delivery</div>
                  <div className="font-medium text-sm">{order.expectedDelivery}</div>
                </div>
              )}
              {order.deliveredAt && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <div className="text-xs text-emerald-600 uppercase tracking-wider mb-0.5">Delivered On</div>
                  <div className="font-medium text-sm text-emerald-700">{new Date(order.deliveredAt).toLocaleDateString()}</div>
                </div>
              )}
              {order.deliveryDays !== null && order.deliveryDays !== undefined && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <div className="text-xs text-emerald-600 uppercase tracking-wider mb-0.5">Delivery Time</div>
                  <div className="font-medium text-sm text-emerald-700">{order.deliveryDays} days</div>
                </div>
              )}
              <div className="bg-muted/40 rounded-lg px-3 py-2">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">SMS Alert</div>
                <div className="font-medium text-sm">{order.smsAlertSent ? "Sent" : "Pending"}</div>
              </div>
            </div>

            {/* Actions */}
            {order.status !== "delivered" && (
              <div className="border-t border-border pt-4">
                <Button onClick={handleAdvanceStatus} disabled={updating} className="gap-2">
                  <Truck className="w-4 h-4" />
                  {updating ? "Updating..." : `Mark as ${statusSteps[currentStepIdx + 1]?.label}`}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
