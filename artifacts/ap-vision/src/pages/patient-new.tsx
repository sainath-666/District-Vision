import { Layout } from "@/components/layout";
import { useCreatePatient, useListDistricts } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";

export default function PatientNew() {
  const [, navigate] = useLocation();
  const { data: districts } = useListDistricts();
  const createPatient = useCreatePatient();

  const [form, setForm] = useState({
    name: "", age: "", gender: "male", phone: "", address: "",
    districtId: "", referredBy: "", hasDiabetes: false, hasHypertension: false,
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.districtId) { setError("Please select a district"); return; }
    try {
      const result = await createPatient.mutateAsync({
        name: form.name, age: parseInt(form.age),
        gender: form.gender as any, phone: form.phone,
        address: form.address, districtId: parseInt(form.districtId),
        referredBy: form.referredBy || null, hasDiabetes: form.hasDiabetes, hasHypertension: form.hasHypertension,
      });
      navigate(`/patients/${result.id}`);
    } catch (err: any) {
      setError(err.message ?? "Failed to register patient");
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/patients"><Button variant="ghost" size="sm" className="gap-2"><ArrowLeft className="w-4 h-4" />Patients</Button></Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">Register Patient</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" />
              New Patient Registration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Patient full name" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="age">Age *</Label>
                  <Input id="age" type="number" required min={1} max={120} value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} placeholder="Age in years" />
                </div>
                <div className="space-y-1.5">
                  <Label>Gender *</Label>
                  <Select value={form.gender} onValueChange={v => setForm(f => ({ ...f, gender: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input id="phone" required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="10-digit mobile number" />
                </div>
                <div className="space-y-1.5">
                  <Label>District *</Label>
                  <Select value={form.districtId} onValueChange={v => setForm(f => ({ ...f, districtId: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select district" /></SelectTrigger>
                    <SelectContent>
                      {districts?.map(d => (
                        <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label htmlFor="address">Address *</Label>
                  <Input id="address" required value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Village / Town, District" />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label htmlFor="referredBy">Referred By</Label>
                  <Input id="referredBy" value={form.referredBy} onChange={e => setForm(f => ({ ...f, referredBy: e.target.value }))} placeholder="PHC, PMOA, NHM Camp, etc." />
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Medical History</h3>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <Label htmlFor="diabetes" className="text-base">Diabetes</Label>
                    <p className="text-xs text-muted-foreground">Patient has history of diabetes mellitus</p>
                  </div>
                  <Switch id="diabetes" checked={form.hasDiabetes} onCheckedChange={v => setForm(f => ({ ...f, hasDiabetes: v }))} />
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <Label htmlFor="hypertension" className="text-base">Hypertension</Label>
                    <p className="text-xs text-muted-foreground">Patient has history of hypertension</p>
                  </div>
                  <Switch id="hypertension" checked={form.hasHypertension} onCheckedChange={v => setForm(f => ({ ...f, hasHypertension: v }))} />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <Button type="submit" disabled={createPatient.isPending} className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  {createPatient.isPending ? "Registering..." : "Register Patient"}
                </Button>
                <Link href="/patients">
                  <Button type="button" variant="outline">Cancel</Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
