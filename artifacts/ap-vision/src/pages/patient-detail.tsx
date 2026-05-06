import { Layout } from "@/components/layout";
import { useGetPatient, useListExaminations, useListSpectacleOrders } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, User, Phone, MapPin, Eye, Glasses, AlertCircle } from "lucide-react";

const statusColors: Record<string, string> = {
  screened: "bg-blue-50 text-blue-700 border-blue-200",
  examined: "bg-indigo-50 text-indigo-700 border-indigo-200",
  prescribed: "bg-amber-50 text-amber-700 border-amber-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function PatientDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id);
  const { data: patient, isLoading } = useGetPatient(id, { query: { enabled: !!id } });
  const { data: exams } = useListExaminations({ patientId: id }, { query: { enabled: !!id } });
  const { data: orders } = useListSpectacleOrders({ query: { enabled: !!id } });

  const patientOrders = orders?.data.filter(o => o.patientId === id);

  if (isLoading) return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </Layout>
  );

  if (!patient) return (
    <Layout>
      <div className="max-w-4xl">
        <Link href="/patients"><Button variant="ghost" className="gap-2 mb-6"><ArrowLeft className="w-4 h-4" />Back</Button></Link>
        <div className="text-center py-16 text-muted-foreground">Patient not found.</div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/patients"><Button variant="ghost" size="sm" className="gap-2"><ArrowLeft className="w-4 h-4" />Patients</Button></Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">{patient.name}</span>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">{patient.name}</CardTitle>
                  <p className="text-sm text-muted-foreground font-mono mt-0.5">{patient.patientCode}</p>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full border capitalize ${statusColors[patient.status]}`}>
                {patient.status}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <InfoBox label="Age" value={`${patient.age} years`} />
              <InfoBox label="Gender" value={patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)} />
              <InfoBox label="District" value={patient.districtName} />
              {patient.referredBy && <InfoBox label="Referred By" value={patient.referredBy} />}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                <span>{patient.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span>{patient.address}</span>
              </div>
            </div>
            {(patient.hasDiabetes || patient.hasHypertension) && (
              <div className="mt-4 flex gap-2 flex-wrap">
                {patient.hasDiabetes && (
                  <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50">Diabetes</Badge>
                )}
                {patient.hasHypertension && (
                  <Badge variant="outline" className="text-red-700 border-red-300 bg-red-50">Hypertension</Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Examinations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              Examinations ({exams?.total ?? 0})
            </CardTitle>
            <Link href={`/examinations/new`}>
              <Button size="sm" variant="outline">New Examination</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {exams?.data.length ? (
              <div className="divide-y divide-border">
                {exams.data.map(exam => (
                  <div key={exam.id} className="p-4 flex items-center justify-between hover:bg-muted/20">
                    <div>
                      <div className="font-medium">{exam.examDate} — {exam.examinedBy}</div>
                      <div className="text-sm text-muted-foreground mt-0.5">{exam.diagnosis ?? "No diagnosis recorded"}</div>
                      {exam.needsReferral && (
                        <div className="flex items-center gap-1 text-xs text-destructive mt-1">
                          <AlertCircle className="w-3 h-3" />
                          Referred to {exam.referralHospital}
                        </div>
                      )}
                    </div>
                    <Link href={`/examinations/${exam.id}`}>
                      <Button variant="ghost" size="sm">View</Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">No examinations yet.</div>
            )}
          </CardContent>
        </Card>

        {/* Spectacle Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Glasses className="w-5 h-5 text-primary" />
              Spectacle Orders ({patientOrders?.length ?? 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {patientOrders?.length ? (
              <div className="divide-y divide-border">
                {patientOrders.map(order => (
                  <div key={order.id} className="p-4 flex items-center justify-between hover:bg-muted/20">
                    <div>
                      <div className="font-medium font-mono text-sm text-muted-foreground">{order.orderCode}</div>
                      <div className="text-sm mt-0.5 capitalize">{order.lensType.replace(/_/g, " ")}</div>
                      {order.deliveryDays !== null && order.deliveryDays !== undefined && (
                        <div className="text-xs text-emerald-600 mt-0.5">Delivered in {order.deliveryDays} days</div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="capitalize">{order.status}</Badge>
                      <Link href={`/spectacles/${order.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">No spectacle orders yet.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-muted/40 rounded-lg px-3 py-2">
      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">{label}</div>
      <div className="font-medium text-sm">{value}</div>
    </div>
  );
}
