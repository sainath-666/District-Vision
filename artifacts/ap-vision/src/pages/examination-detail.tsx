import { Layout } from "@/components/layout";
import { useGetExamination } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, AlertCircle } from "lucide-react";

function VaRow({ label, ucva, bcva, pinhole }: { label: string; ucva?: string | null; bcva?: string | null; pinhole?: string | null }) {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-2 px-3 font-medium text-sm w-24">{label}</td>
      <td className="py-2 px-3 text-sm text-center tabular-nums">{ucva || "—"}</td>
      <td className="py-2 px-3 text-sm text-center tabular-nums">{bcva || "—"}</td>
      <td className="py-2 px-3 text-sm text-center tabular-nums">{pinhole || "—"}</td>
    </tr>
  );
}

function RefRow({ label, sphere, cylinder, axis, add, iop }: { label: string; sphere?: string | null; cylinder?: string | null; axis?: string | null; add?: string | null; iop?: string | null }) {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-2 px-3 font-medium text-sm w-24">{label}</td>
      <td className="py-2 px-3 text-sm text-center tabular-nums">{sphere || "—"}</td>
      <td className="py-2 px-3 text-sm text-center tabular-nums">{cylinder || "—"}</td>
      <td className="py-2 px-3 text-sm text-center tabular-nums">{axis || "—"}</td>
      <td className="py-2 px-3 text-sm text-center tabular-nums">{add || "—"}</td>
      <td className="py-2 px-3 text-sm text-center tabular-nums">{iop ? `${iop} mmHg` : "—"}</td>
    </tr>
  );
}

export default function ExaminationDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id);
  const { data: exam, isLoading } = useGetExamination(id, { query: { enabled: !!id } });

  if (isLoading) return (
    <Layout>
      <div className="max-w-4xl space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </Layout>
  );

  if (!exam) return (
    <Layout>
      <div className="max-w-4xl">
        <Link href="/examinations"><Button variant="ghost" className="gap-2 mb-6"><ArrowLeft className="w-4 h-4" />Back</Button></Link>
        <div className="text-center py-16 text-muted-foreground">Examination not found.</div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/examinations"><Button variant="ghost" size="sm" className="gap-2"><ArrowLeft className="w-4 h-4" />Examinations</Button></Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">{exam.patientName}</span>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">
                  <Link href={`/patients/${exam.patientId}`} className="hover:underline">{exam.patientName}</Link>
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Examined by {exam.examinedBy} ({exam.designation}) — {exam.examDate}
                </p>
              </div>
              <Badge variant="outline">{exam.districtName}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {exam.needsReferral && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive mb-4 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Referred to <strong>{exam.referralHospital ?? "regional eye hospital"}</strong></span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Visual Acuity */}
        <Card>
          <CardHeader><CardTitle className="text-base">Visual Acuity</CardTitle></CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead className="bg-muted/40 border-b border-border">
                <tr>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Eye</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">UCVA</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">BCVA</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pinhole</th>
                </tr>
              </thead>
              <tbody>
                <VaRow label="Right (OD)" ucva={exam.odUcva} bcva={exam.odBcva} pinhole={exam.odPinhole} />
                <VaRow label="Left (OS)" ucva={exam.osUcva} bcva={exam.osBcva} pinhole={exam.osPinhole} />
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Refraction */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Refraction</CardTitle>
              {exam.lensType && (
                <Badge variant="secondary" className="capitalize">{exam.lensType.replace(/_/g, " ")}</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead className="bg-muted/40 border-b border-border">
                <tr>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Eye</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sphere</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cylinder</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Axis</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Add</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">IOP</th>
                </tr>
              </thead>
              <tbody>
                <RefRow label="Right (OD)" sphere={exam.odSphere} cylinder={exam.odCylinder} axis={exam.odAxis} add={exam.odAdd} iop={exam.odIop} />
                <RefRow label="Left (OS)" sphere={exam.osSphere} cylinder={exam.osCylinder} axis={exam.osAxis} add={exam.osAdd} iop={exam.osIop} />
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Diagnosis */}
        {(exam.diagnosis || exam.treatment || exam.remarks) && (
          <Card>
            <CardHeader><CardTitle className="text-base">Diagnosis & Treatment</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {exam.diagnosis && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Diagnosis</p>
                  <p>{exam.diagnosis}</p>
                </div>
              )}
              {exam.treatment && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Treatment / Advice</p>
                  <p>{exam.treatment}</p>
                </div>
              )}
              {exam.remarks && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Remarks</p>
                  <p className="text-muted-foreground">{exam.remarks}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
