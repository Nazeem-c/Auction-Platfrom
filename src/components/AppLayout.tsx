import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Shield, Presentation, Trophy, Monitor, Settings } from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/players", icon: Users, label: "Players" },
  { to: "/teams", icon: Shield, label: "Teams" },
  { to: "/auction", icon: Presentation, label: "Auction" },
  { to: "/presenter", icon: Monitor, label: "Presenter" },
  { to: "/tournament", icon: Trophy, label: "Tournament" },
  { to: "/results", icon: Trophy, label: "Results" },
  { to: "/analysis", icon: Presentation, label: "Analysis" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen">
      {/* Sidebar — fixed, never scrolls */}
      <aside className="w-64 fixed left-0 top-0 h-screen border-r border-border bg-card flex flex-col shrink-0 z-40">
        <div className="p-6 border-b border-border">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 p-1.5 border border-primary/20 flex items-center justify-center transition-transform group-hover:scale-110">
              <img src="/Logo-dark.svg" alt="CAL Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-black text-primary leading-none tracking-tighter">CRICKET AUCTION</span>
              <span className="text-xl font-display font-black text-foreground leading-none tracking-tight">LEAGUE</span>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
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

      {/* Main — offset by sidebar width */}
      <main className="flex-1 ml-64 overflow-auto">{children}</main>
    </div>
  );
}
