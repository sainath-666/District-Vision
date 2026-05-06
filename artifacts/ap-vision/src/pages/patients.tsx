import { Layout } from "@/components/layout";
import { useListPatients } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { PlusCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Patients() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useListPatients({ page, limit: 20 });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Patients</h1>
            <p className="text-muted-foreground mt-1">Manage beneficiary records and screening status.</p>
          </div>
          <Link href="/patients/new">
            <Button className="gap-2">
              <PlusCircle className="w-4 h-4" />
              Register Patient
            </Button>
          </Link>
        </div>

        <Card>
          <div className="p-4 border-b border-border flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search patients..." className="pl-9" />
            </div>
          </div>
          
          <div className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {data?.data.map((patient) => (
                  <div key={patient.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                    <div className="flex flex-col">
                      <Link href={`/patients/${patient.id}`} className="font-semibold hover:underline text-lg">
                        {patient.name}
                      </Link>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <span>{patient.patientCode}</span>
                        <span>•</span>
                        <span>{patient.age}y / {patient.gender}</span>
                        <span>•</span>
                        <span>{patient.districtName}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={
                        patient.status === 'delivered' ? 'default' :
                        patient.status === 'prescribed' ? 'secondary' :
                        patient.status === 'examined' ? 'outline' : 'outline'
                      } className="capitalize">
                        {patient.status}
                      </Badge>
                      <Link href={`/patients/${patient.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                    </div>
                  </div>
                ))}
                {!data?.data.length && (
                  <div className="p-8 text-center text-muted-foreground">No patients found.</div>
                )}
              </div>
            )}
          </div>
          
          {data && data.total > 0 && (
            <div className="p-4 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
              <div>Showing page {page} of {Math.ceil(data.total / data.limit)}</div>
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