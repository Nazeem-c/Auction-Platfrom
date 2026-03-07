import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Shield, Presentation, Trophy, Monitor } from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/players", icon: Users, label: "Players" },
  { to: "/teams", icon: Shield, label: "Teams" },
  { to: "/auction", icon: Presentation, label: "Auction" },
  { to: "/presenter", icon: Monitor, label: "Presenter" },
  { to: "/results", icon: Trophy, label: "Results" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col shrink-0">
        <div className="p-6 border-b border-border">
          <h1 className="text-2xl font-display font-bold tracking-wider">
            <span className="text-primary">AUCTION</span>
            <span className="text-foreground opacity-60 text-lg ml-1">LIVE</span>
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="glass rounded-lg p-3 text-xs text-muted-foreground">
            <span className="text-primary font-semibold">Admin</span> mode active
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
