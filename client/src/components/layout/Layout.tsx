import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLoan } from "@/context/LoanContext";
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  CreditCard,
  User,
  Database,
  MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import logo from "@assets/generated_images/minimalist_fintech_logo_geometric_shape_blue_teal.png";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useLoan();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, href: "/" },
    { label: "My Applications", icon: FileText, href: "/applications" },
    { label: "Payments", icon: CreditCard, href: "/payments" },
    { label: "Messages", icon: MessageSquare, href: "/messages" },
    { label: "Profile", icon: User, href: "/profile" },
    { label: "Settings", icon: Settings, href: "/settings" },
  ];
  
  // Only show Admin Database if user is admin
  if (user?.isAdmin) {
    navItems.splice(4, 0, { label: "Admin Database", icon: Database, href: "/database" });
  }

  const Sidebar = () => (
    <div className="flex h-full flex-col bg-slate-900 text-white border-r border-slate-800">
      <div className="p-6 flex items-center gap-3">
        <img src={logo} alt="Logo" className="h-10 w-10 rounded-lg bg-white p-1" />
        <div>
          <h1 className="text-xl font-bold tracking-tight font-heading">FinAgent</h1>
          <p className="text-xs text-slate-400">AI Lending Assistant</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 ${
                location === item.href
                  ? "bg-accent text-white shadow-lg shadow-accent/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 mb-3">
          <Avatar>
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`} />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
          onClick={logout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Header */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-16 md:hidden flex items-center justify-between px-4 border-b bg-background">
          <div className="flex items-center gap-2">
            <img src={logo} alt="Logo" className="h-8 w-8 rounded bg-slate-900 p-1" />
            <span className="font-bold font-heading">FinAgent</span>
          </div>
          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 bg-slate-900 text-white w-72 border-r-slate-800">
              <Sidebar />
            </SheetContent>
          </Sheet>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-slate-50/50 dark:bg-slate-950">
          <div className="container mx-auto p-4 md:p-8 max-w-7xl h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
