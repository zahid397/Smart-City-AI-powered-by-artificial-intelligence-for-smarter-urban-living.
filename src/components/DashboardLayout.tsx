import { ReactNode, useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import { Link } from "react-router-dom";
import { Bell, Search } from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex w-full bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-white/5 bg-background/70 backdrop-blur-xl">
          <div className="h-full flex items-center justify-between px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-white/5"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              {title && <h1 className="text-lg font-semibold hidden sm:block">{title}</h1>}
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-muted-foreground text-sm w-64">
                <Search className="h-4 w-4" />
                <input
                  placeholder="Search anything..."
                  className="bg-transparent outline-none flex-1 text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <button className="relative p-2 rounded-lg hover:bg-white/5">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive animate-pulse" />
              </button>
              <Link
                to="/"
                className="ml-1 h-9 w-9 rounded-full bg-gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground"
              >
                SL
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-full overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
