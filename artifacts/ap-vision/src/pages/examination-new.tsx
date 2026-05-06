import { Layout } from "@/components/layout";
import { useCreateExamination, useListPatients } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Eye } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";

type EyeData = {
  ucva: string; bcva: string; pinhole: string;
  sphere: string; cylinder: string; axis: string; add: string;
  iop: string;
};

const defaultEye = (): EyeData => ({ ucva: "", bcva: "", pinhole: "", sphere: "", cylinder: "", axis: "", add: "", iop: "" });

function EyeSection({ label, eye, onChange }: { label: string; eye: EyeData; onChange: (data: Partial<EyeData>) => void }) {
  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-sm text-primary border-b border-primary/20 pb-1">{label}</h4>
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">UCVA</Label>
          <Input placeholder="6/60" value={eye.ucva} onChange={e => onChange({ ucva: e.target.value })} className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">BCVA</Label>
          <Input placeholder="6/6" value={eye.bcva} onChange={e => onChange({ bcva: e.target.value })} className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Pinhole</Label>
          <Input placeholder="6/9" value={eye.pinhole} onChange={e => onChange({ pinhole: e.target.value })} className="h-8 text-sm" />
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Sphere</Label>
          <Input placeholder="-2.50" value={eye.sphere} onChange={e => onChange({ sphere: e.target.value })} className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Cylinder</Label>
          <Input placeholder="-0.75" value={eye.cylinder} onChange={e => onChange({ cylinder: e.target.value })} className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Axis</Label>
          <Input placeholder="90" value={eye.axis} onChange={e => onChange({ axis: e.target.value })} className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Add</Label>
          <Input placeholder="+2.00" value={eye.add} onChange={e => onChange({ add: e.target.value })} className="h-8 text-sm" />
        </div>
      </div>
      <div className="space-y-1 max-w-[120px]">
        <Label className="text-xs text-muted-foreground">IOP (mmHg)</Label>
        <Input placeholder="14" value={eye.iop} onChange={e => onChange({ iop: e.target.value })} className="h-8 text-sm" />
      </div>
    </div>
  );
}

export default function ExaminationNew() {
  const [, navigate] = useLocation();
  const { data: patients } = useListPatients({ limit: 100 });
  const createExam = useCreateExamination();

  const [patientId, setPatientId] = useState("");
  const [examinedBy, setExaminedBy] = useState("");
  const [designation, setDesignation] = useState("");
  const [examDate, setExamDate] = useState(new Date().toISOString().split("T")[0]);
  const [od, setOd] = useState(defaultEye());
  const [os, setOs] = useState(defaultEye());
  const [lensType, setLensType] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [remarks, setRemarks] = useState("");
  const [needsReferral, setNeedsReferral] = useState(false);
  const [referralHospital, setReferralHospital] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!patientId) { setError("Please select a patient"); return; }
    if (!examinedBy) { setError("Please enter examiner name"); return; }
    try {
      const result = await createExam.mutateAsync({
        patientId: parseInt(patientId),
        examinedBy, designation, examDate,
        odUcva: od.ucva || null, osUcva: os.ucva || null,
        odBcva: od.bcva || null, osBcva: os.bcva || null,
        odPinhole: od.pinhole || null, osPinhole: os.pinhole || null,
        odSphere: od.sphere || null, odCylinder: od.cylinder || null,
        odAxis: od.axis || null, odAdd: od.add || null,
        osSphere: os.sphere || null, osCylinder: os.cylinder || null,
        osAxis: os.axis || null, osAdd: os.add || null,
        lensType: (lensType || null) as any,
        odIop: od.iop || null, osIop: os.iop || null,
        diagnosis: diagnosis || null, treatment: treatment || null,
        remarks: remarks || null, needsReferral,
        referralHospital: needsReferral ? (referralHospital || null) : null,
      });
      navigate(`/examinations/${result.id}`);
    } catch (err: any) {
      setError(err.message ?? "Failed to save examination");
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/examinations"><Button variant="ghost" size="sm" className="gap-2"><ArrowLeft className="w-4 h-4" />Examinations</Button></Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">New Examination</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient & Examiner */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Eye className="w-4 h-4 text-primary" />
                Patient & Examiner Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <Label>Patient *</Label>
                <Select value={patientId} onValueChange={setPatientId}>
                  <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                  <SelectContent>
                    {patients?.data.map(p => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name} ({p.patientCode}) — {p.districtName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Examined By *</Label>
                <Input required value={examinedBy} onChange={e => setExaminedBy(e.target.value)} placeholder="Dr. Full Name" />
              </div>
              <div className="space-y-1.5">
                <Label>Designation *</Label>
                <Input required value={designation} onChange={e => setDesignation(e.target.value)} placeholder="PMOA / Ophthalmologist" />
              </div>
              <div className="space-y-1.5">
                <Label>Examination Date *</Label>
                <Input type="date" required value={examDate} onChange={e => setExamDate(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {/* Visual Acuity & Refraction */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Visual Acuity & Refraction</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <EyeSection label="Right Eye (OD)" eye={od} onChange={d => setOd(prev => ({ ...prev, ...d }))} />
              <EyeSection label="Left Eye (OS)" eye={os} onChange={d => setOs(prev => ({ ...prev, ...d }))} />
            </CardContent>
          </Card>

          {/* Lens & Prescription */}
          <Card>
            <CardHeader><CardTitle className="text-base">Prescription</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-1.5 max-w-xs">
                <Label>Lens Type</Label>
                <Select value={lensType} onValueChange={setLensType}>
                  <SelectTrigger><SelectValue placeholder="Select lens type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single_vision_distance">Single Vision Distance</SelectItem>
                    <SelectItem value="single_vision_near">Single Vision Near</SelectItem>
                    <SelectItem value="bifocal">Bifocal</SelectItem>
                    <SelectItem value="progressive">Progressive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Diagnosis */}
          <Card>
            <CardHeader><CardTitle className="text-base">Diagnosis & Treatment</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Diagnosis</Label>
                <Input value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="e.g. Myopia with astigmatism" />
              </div>
              <div className="space-y-1.5">
                <Label>Treatment / Advice</Label>
                <Textarea value={treatment} onChange={e => setTreatment(e.target.value)} placeholder="Recommended management plan..." rows={2} />
              </div>
              <div className="space-y-1.5">
                <Label>Remarks</Label>
                <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Additional observations..." rows={2} />
              </div>
              <div className="flex items-center justify-between py-2 border-t border-border pt-4">
                <div>
                  <Label htmlFor="referral" className="text-base">Needs Referral</Label>
                  <p className="text-xs text-muted-foreground">Refer to regional/government eye hospital</p>
                </div>
                <Switch id="referral" checked={needsReferral} onCheckedChange={setNeedsReferral} />
              </div>
              {needsReferral && (
                <div className="space-y-1.5">
                  <Label>Referral Hospital</Label>
                  <Input value={referralHospital} onChange={e => setReferralHospital(e.target.value)} placeholder="Government Eye Hospital / Regional Eye Centre" />
                </div>
              )}
            </CardContent>
          </Card>

          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>
          )}

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={createExam.isPending} className="gap-2">
              <Eye className="w-4 h-4" />
              {createExam.isPending ? "Saving..." : "Save Examination"}
            </Button>
            <Link href="/examinations">
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
          </div>
        </form>
      </div>
    </Layout>
  );
}
