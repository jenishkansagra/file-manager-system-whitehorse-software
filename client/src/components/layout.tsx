import { Link, useLocation } from "wouter";
import { useStore, Role } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Film,
  Image as ImageIcon,
  BarChart,
  Search,
  FileText,
  Mic,
  Stethoscope,
  Users,
  FileSignature,
  Calendar,
  UserCircle,
  LifeBuoy,
  MessageSquare,
  Video,
  Star,
  LogOut,
  Settings,
  ShieldCheck
} from "lucide-react";

const SIDEBAR_ITEMS = [
  { 
    icon: Film, 
    label: "Reels", 
    id: "reels", 
    roles: ["admin", "reels", "client"] 
  },
  { 
    icon: ImageIcon, 
    label: "Graphics", 
    id: "graphics", 
    roles: ["admin", "graphics", "client"] 
  },
  { 
    icon: BarChart, 
    label: "GMB Report", 
    id: "gmb_report", 
    roles: ["admin", "social_media", "sales", "client"] 
  },
  { 
    icon: Search, 
    label: "SEO Report", 
    id: "seo_report", 
    roles: ["admin", "social_media", "sales", "client"] 
  },
  { 
    icon: FileText, 
    label: "Project Report", 
    id: "project_report", 
    roles: ["admin", "social_media", "sales", "client"] 
  },
  { 
    icon: Mic, 
    label: "Podcasts", 
    id: "podcasts", 
    roles: ["admin", "social_media", "sales", "reels", "client"] 
  },
  { 
    icon: Stethoscope, 
    label: "Medical Camps", 
    id: "medical_camps", 
    roles: ["admin", "social_media", "reels", "graphics", "client"] // Visible to Reels/Graphics too
  },
  { 
    icon: Users, 
    label: "Reporting Meeting", 
    id: "reporting_meeting", 
    roles: ["admin", "sales", "client"] 
  },
  { 
    icon: FileSignature, 
    label: "Agreement", 
    id: "agreement", 
    roles: ["admin", "sales", "client"] 
  },
  { 
    icon: Calendar, 
    label: "Festival Posts", 
    id: "festival_posts", 
    roles: ["admin", "graphics", "client"] 
  },
  { 
    icon: UserCircle, 
    label: "Client Details", 
    id: "client_details", 
    roles: ["admin", "client", "reels", "graphics"] 
  },
  { 
    icon: LifeBuoy, 
    label: "Support", 
    id: "support", 
    roles: ["admin", "client"] 
  },
  { 
    icon: MessageSquare, 
    label: "Client Suggestion", 
    id: "suggestion", 
    roles: ["admin", "client"] 
  },
  { 
    icon: Video, 
    label: "Client Video Shoot", 
    id: "video_shoot", 
    roles: ["admin", "client", "reels", "graphics"] 
  },
  { 
    icon: Star, 
    label: "Rating", 
    id: "rating", 
    roles: ["admin", "client"] 
  },
];

export function Sidebar() {
  const [location] = useLocation();
  const { currentUser, logout } = useStore();

  if (!currentUser) return null;

  const filteredItems = SIDEBAR_ITEMS.filter(item => 
    currentUser.role === 'admin' || item.roles.includes(currentUser.role)
  );

  return (
    <div className="w-64 border-r bg-card flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold font-heading tracking-tight flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
            C
          </div>
          ClientFlow
        </h1>
        <p className="text-xs text-muted-foreground mt-2 font-medium">
          {currentUser.role === 'client' ? 'Client Portal' : 'Agency Dashboard'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
        {currentUser.role === 'admin' && (
          <Link href="/admin">
            <a className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all mb-4 border border-primary/20",
              location === "/admin" 
                ? "bg-primary/10 text-primary" 
                : "text-foreground hover:bg-secondary"
            )}>
              <ShieldCheck className="w-4 h-4 text-primary" />
              Admin Panel
            </a>
          </Link>
        )}

        <div className="text-xs font-semibold text-muted-foreground px-3 mb-2 uppercase tracking-wider">
          Modules
        </div>

        {filteredItems.map((item) => {
          const isActive = location.includes(`/${item.id}`);
          return (
            <Link key={item.id} href={`/dashboard/${item.id}`}>
              <a className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all group",
                isActive 
                  ? "bg-primary/10 text-primary hover:bg-primary/15" 
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}>
                <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                {item.label}
              </a>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t bg-secondary/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser.name}</p>
            <p className="text-xs text-muted-foreground truncate capitalize">{currentUser.role.replace('_', ' ')}</p>
          </div>
        </div>
        <button 
          onClick={() => { logout(); window.location.href = '/'; }}
          className="w-full flex items-center justify-center gap-2 text-sm text-destructive hover:bg-destructive/10 px-3 py-2 rounded-md transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background pl-64">
      <Sidebar />
      <main className="min-h-screen">
        {children}
      </main>
    </div>
  );
}
