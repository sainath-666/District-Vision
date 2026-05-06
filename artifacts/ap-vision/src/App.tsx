import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Districts from "@/pages/districts";
import DistrictDetail from "@/pages/district-detail";
import Patients from "@/pages/patients";
import PatientDetail from "@/pages/patient-detail";
import PatientNew from "@/pages/patient-new";
import Examinations from "@/pages/examinations";
import ExaminationNew from "@/pages/examination-new";
import ExaminationDetail from "@/pages/examination-detail";
import Spectacles from "@/pages/spectacles";
import SpectacleDetail from "@/pages/spectacle-detail";
import Reports from "@/pages/reports";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/districts" component={Districts} />
      <Route path="/districts/:id" component={DistrictDetail} />
      <Route path="/patients" component={Patients} />
      <Route path="/patients/new" component={PatientNew} />
      <Route path="/patients/:id" component={PatientDetail} />
      <Route path="/examinations" component={Examinations} />
      <Route path="/examinations/new" component={ExaminationNew} />
      <Route path="/examinations/:id" component={ExaminationDetail} />
      <Route path="/spectacles" component={Spectacles} />
      <Route path="/spectacles/:id" component={SpectacleDetail} />
      <Route path="/reports" component={Reports} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
