import { Link, useLocation } from "wouter";
import { Activity, Users, Eye, Glasses, Map, FileBarChart2 } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: Activity },
    { href: "/districts", label: "Districts", icon: Map },
    { href: "/patients", label: "Patients", icon: Users },
    { href: "/examinations", label: "Examinations", icon: Eye },
    { href: "/spectacles", label: "Spectacles", icon: Glasses },
    { href: "/reports", label: "Reports", icon: FileBarChart2 },
  ];

  return (
    <div className="min-h-screen bg-background flex text-foreground">
      <div className="w-64 bg-card border-r border-border hidden md:flex flex-col">
        <div className="p-6 border-b border-border flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">AP</div>
          <span className="font-bold text-xl tracking-tight">Vision</span>
        </div>
        <nav className="p-4 flex-1 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive 
                    ? "bg-primary text-primary-foreground font-medium shadow-sm" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <main className="p-8 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}