import { Layout } from "@/components/layout";
import { useListDistricts } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";

export default function Districts() {
  const { data, isLoading } = useListDistricts();

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Districts Overview</h1>
          <p className="text-muted-foreground mt-1">Status of eye screening programs across all 26 districts.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {data?.map(district => (
              <Link key={district.id} href={`/districts/${district.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                  <CardContent className="p-6 flex flex-col justify-between h-full space-y-4">
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-lg">{district.name}</h3>
                          <p className="text-sm text-muted-foreground">{district.region}</p>
                        </div>
                        <div className={`px-2 py-1 text-xs font-semibold rounded-full uppercase tracking-wider ${
                          district.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' :
                          district.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {district.status}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Screening Progress</span>
                          <span className="font-medium">{Math.round((district.totalScreened / district.population) * 100)}%</span>
                        </div>
                        <Progress value={(district.totalScreened / district.population) * 100} className="h-2" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50">
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wider">Examined</p>
                          <p className="font-semibold">{district.totalExamined.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wider">Delivered</p>
                          <p className="font-semibold text-primary">{district.totalDelivered.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}