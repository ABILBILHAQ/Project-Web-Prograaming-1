import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BarChart3, MessageSquarePlus, Shield, LogOut } from "lucide-react";
import { SchoolIcon, MenuIcon } from "@/components/SchoolIcon";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession, clearAdminSession } from "@/lib/feedbackStore";
import { preloadRoute } from "@/lib/preload";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface LayoutProps {
  children: React.ReactNode;
}

const HomeIcon = ({ className }: { className?: string }) => (
  <SchoolIcon size={18} className={className} />
);

const navItems = [
  { to: "/", label: "Beranda", icon: HomeIcon },
  { to: "/feedback", label: "Beri Feedback", icon: MessageSquarePlus },
  { to: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { to: "/admin", label: "Admin", icon: Shield },
];

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const checkAuth = () => {
      const local = getAdminSession();
      if (local) {
        setIsLoggedIn(true);
        return;
      }
      supabase.auth.getSession().then(({ data }) => {
        setIsLoggedIn(!!data?.session);
      }).catch(() => { });
    };

    checkAuth();

    const handleAuthChange = (e: Event) => {
      const custom = e as CustomEvent;
      if (custom.detail) {
        setIsLoggedIn(true);
      } else {
        checkAuth();
      }
    };

    window.addEventListener("pkkmb-auth-change", handleAuthChange);
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      if (session) setIsLoggedIn(true);
      else checkAuth();
    });

    return () => {
      window.removeEventListener("pkkmb-auth-change", handleAuthChange);
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    clearAdminSession();
    try {
      await supabase.auth.signOut();
    } catch { }
    setIsLoggedIn(false);
    navigate("/");
  };

  const triggerPreload = (path: string) => {
    if (path === "/feedback") preloadRoute("feedback");
    else if (path === "/dashboard") preloadRoute("dashboard");
    else if (path === "/admin") preloadRoute("admin");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container px-4 sm:px-8 flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-semibold text-primary">
            <div className="h-9 w-9 rounded-lg bg-gradient-hero flex items-center justify-center shadow-elegant shrink-0">
              <SchoolIcon size={24} className="text-primary-foreground" />
            </div>
            <span className="text-sm leading-tight">
              Evaluasi PKKMB
              <span className="block text-xs font-normal text-muted-foreground">
                Analisis Sentimen
              </span>
            </span>
          </Link>

          {/* Navigasi Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onMouseEnter={() => triggerPreload(item.to)}
                  onTouchStart={() => triggerPreload(item.to)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {isLoggedIn && (
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="ml-1 text-muted-foreground hover:text-foreground"
                id="navbar-logout-btn"
              >
                <LogOut className="h-4 w-4" />
                <span className="ml-1.5">Keluar</span>
              </Button>
            )}
          </nav>

          {/* Navigasi Mobile (Ikon Menu Google Material Symbols) */}
          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Buka menu navigasi"
                  id="mobile-menu-trigger"
                  className="h-10 w-10 text-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  <MenuIcon size={26} />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 bg-card border-l p-6 flex flex-col">
                <SheetHeader className="text-left pb-4 border-b">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-lg bg-gradient-hero flex items-center justify-center shadow-elegant shrink-0">
                      <SchoolIcon size={22} className="text-primary-foreground" />
                    </div>
                    <div>
                      <SheetTitle className="text-sm font-semibold text-primary leading-tight">
                        Evaluasi PKKMB
                      </SheetTitle>
                      <SheetDescription className="text-xs text-muted-foreground">
                        Analisis Sentimen
                      </SheetDescription>
                    </div>
                  </div>
                </SheetHeader>

                <nav className="mt-3 flex flex-col gap-1.5">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        onTouchStart={() => triggerPreload(item.to)}
                        onMouseEnter={() => triggerPreload(item.to)}
                        className={cn(
                          "flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors",
                          active
                            ? "bg-accent text-accent-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                {isLoggedIn && (
                  <div className="mt-auto pt-4 border-t">
                    <Button
                      onClick={handleLogout}
                      variant="outline"
                      className="w-full justify-start gap-2.5 text-muted-foreground hover:text-foreground"
                      id="mobile-logout-btn"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Keluar</span>
                    </Button>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t bg-card mt-auto">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          <p className="font-medium text-foreground mb-1">
            Sistem Evaluasi Kepuasan Mahasiswa Terhadap Kegiatan PKKMB
          </p>
          <p>Berbasis Analisis Sentimen · Powered by kelompok 4</p>
        </div>
      </footer>
    </div>
  );
};
