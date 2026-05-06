import { Layout } from "@/components/layout";
import { useListExaminations } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { PlusCircle, AlertCircle, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function Examinations() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useListExaminations({ page, limit: 20 });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Eye Examinations</h1>
            <p className="text-muted-foreground mt-1">Clinical examination records across all districts.</p>
          </div>
          <Link href="/examinations/new">
            <Button className="gap-2">
              <PlusCircle className="w-4 h-4" />
              New Examination
            </Button>
          </Link>
        </div>

        <Card>
          <div className="divide-y divide-border">
            {isLoading ? (
              <div className="p-4 space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
              </div>
            ) : (
              <>
                {data?.data.map((exam) => (
                  <div key={exam.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <Link href={`/examinations/${exam.id}`} className="font-semibold text-lg hover:underline">
                          {exam.patientName}
                        </Link>
                        {exam.needsReferral && (
                          <Badge variant="destructive" className="text-xs gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Referral
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2 flex-wrap">
                        <span>{exam.districtName}</span>
                        <span>•</span>
                        <span>{exam.examDate}</span>
                        <span>•</span>
                        <span>By {exam.examinedBy}</span>
                        {exam.diagnosis && (
                          <>
                            <span>•</span>
                            <span className="text-foreground/70">{exam.diagnosis}</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                        <span>OD: VA {exam.odUcva ?? "—"} → {exam.odBcva ?? "—"}</span>
                        <span>OS: VA {exam.osUcva ?? "—"} → {exam.osBcva ?? "—"}</span>
                        {exam.lensType && (
                          <Badge variant="outline" className="text-xs capitalize">
                            {exam.lensType.replace(/_/g, " ")}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {!exam.needsReferral && (
                        <div className="text-xs text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          No referral
                        </div>
                      )}
                      <Link href={`/examinations/${exam.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                    </div>
                  </div>
                ))}
                {!data?.data.length && (
                  <div className="p-12 text-center text-muted-foreground">No examinations recorded yet.</div>
                )}
              </>
            )}
          </div>
          {data && data.total > 0 && (
            <div className="p-4 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
              <div>Showing {data.data.length} of {data.total} records</div>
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
