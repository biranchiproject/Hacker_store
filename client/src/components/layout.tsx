import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Menu,
  X,
  Search,
  User as UserIcon,
  LayoutGrid,
  Shield,
  LogOut,
  PlusCircle,
  ShoppingBag,
  Terminal,
  Mail,
  Code
} from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { MatrixRain } from "./matrix-rain";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ContactModal } from "./contact-modal";

export function Layout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [contactType, setContactType] = useState<"Admin" | "Developer">("Admin");
  const { settings } = useSiteSettings();

  // Helper to convert hex to HSL for Tailwind
  const hexToHSL = (hex: string): string => {
      let r = 0, g = 0, b = 0;
      if (hex.length === 4) {
          r = parseInt(hex[1] + hex[1], 16);
          g = parseInt(hex[2] + hex[2], 16);
          b = parseInt(hex[3] + hex[3], 16);
      } else if (hex.length === 7) {
          r = parseInt(hex.substring(1, 3), 16);
          g = parseInt(hex.substring(3, 5), 16);
          b = parseInt(hex.substring(5, 7), 16);
      }
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0;
      const l = (max + min) / 2;
      if (max !== min) {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
              case r: h = (g - b) / d + (g < b ? 6 : 0); break;
              case g: h = (b - r) / d + 2; break;
              case b: h = (r - g) / d + 4; break;
          }
          h /= 6;
      }
      return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  // Apply dynamic colors
  useEffect(() => {
    // Increment visits once per mount (basic tracking)
    fetch("/api/visits/increment", { method: "POST" }).catch(() => {});

    if (settings?.primaryColor) {
      document.documentElement.style.setProperty('--primary', hexToHSL(settings.primaryColor));
    }
    if (settings?.secondaryColor) {
      document.documentElement.style.setProperty('--secondary', hexToHSL(settings.secondaryColor));
    }
    if (settings?.accentColor) {
        document.documentElement.style.setProperty('--accent', hexToHSL(settings.accentColor));
    }
  }, [settings]);
  useEffect(() => {
    // Debounce timer
    const timer = setTimeout(() => {
      if (search.trim()) {
        setLocation(`/?search=${encodeURIComponent(search)}`);
      } else if (search === "") {
        // Only clear if we are already searching to avoid loop on initial load
        if (window.location.search.includes("search=")) {
          setLocation("/");
        }
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search, setLocation]);

  // Sync state with URL on load/popstate
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("search");
    if (query) {
      setSearch(query);
    }
  }, []);



  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Search is handled by useEffect
  };

  // Scroll to top on location change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary selection:text-black">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-primary/20 bg-black/80 backdrop-blur-md supports-[backdrop-filter]:bg-black/60">
        <div className="container flex h-16 items-center px-4 md:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="mr-2 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[240px] bg-card border-r-border">
              <div className="flex flex-col gap-4 py-4">
                <Link href="/" className="flex items-center gap-2 px-2">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center border border-primary/30 shadow-[0_0_10px_rgba(0,255,159,0.3)] overflow-hidden">
                    {settings?.appPhoto ? (
                      <img src={settings.appPhoto} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Terminal className="text-black h-6 w-6" />
                    )}
                  </div>
                  <span className="font-display font-bold text-xl text-foreground">{settings?.appName || "Brog Tools"}</span>
                </Link>
                <div className="flex flex-col gap-1">
                  <Link href="/" className="px-2 py-2 text-lg hover:text-primary transition-colors">Home</Link>
                  <Link href="/profile" className="px-2 py-2 text-lg hover:text-primary transition-colors">Profile</Link>
                  {user?.role === 'admin' && (
                    <Link href="/console" className="px-2 py-2 text-lg hover:text-primary transition-colors">Admin Console</Link>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/" className="mr-6 hidden md:flex items-center gap-2 group">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center border border-primary/30 group-hover:shadow-[0_0_15px_rgba(0,255,159,0.6)] transition-all duration-300 overflow-hidden">
              {settings?.appPhoto ? (
                <img src={settings.appPhoto} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <Terminal className="text-black h-6 w-6" />
              )}
            </div>
            <span className="hidden font-bold sm:inline-block font-display text-xl tracking-tight text-white group-hover:text-primary transition-colors hover:animate-pulse">
              {settings?.appName || "Brog Tools"}
            </span>
          </Link>

          <div className="flex flex-1 items-center justify-center md:justify-end px-2 md:px-0">
            <form onSubmit={handleSearch} className="w-full max-w-sm relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search tools..."
                className="w-full pl-9 bg-black/40 border-border/50 focus-visible:ring-primary focus-visible:shadow-[0_0_15px_rgba(0,255,159,0.5)] rounded-full transition-all duration-300 focus-visible:w-full focus-visible:bg-black/80 text-white"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>
          </div>

          <nav className="flex items-center gap-2 ml-4">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Button variant="ghost" size="icon" asChild className="hidden md:flex text-muted-foreground hover:text-primary hover:bg-primary/10">
                    <Link href="/submit">
                      <PlusCircle className="h-5 w-5" />
                      <span className="sr-only">Submit App</span>
                    </Link>
                  </Button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-9 w-9 rounded-full ml-2 ring-2 ring-transparent hover:ring-primary/50 transition-all">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-primary/20 text-primary font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-card border-border/50" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-border/50" />
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="cursor-pointer">
                        <UserIcon className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    {(user.role === 'super_admin' || user.role === 'admin') && (
                      <DropdownMenuItem asChild>
                        <Link href="/developer" className="cursor-pointer font-medium text-primary">
                          <LayoutGrid className="mr-2 h-4 w-4" />
                          <span>Developer Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {(user.role === 'super_admin' || user.role === 'admin') && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href="/submit?mode=apk" className="cursor-pointer">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            <span>Submit APK Tool</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/submit?mode=pwa" className="cursor-pointer">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            <span>Submit PWA Tool</span>
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    {user.role === 'super_admin' && (
                      <DropdownMenuItem asChild>
                        <Link href="/console" className="cursor-pointer border-t border-white/5 mt-1 pt-2">
                          <Shield className="mr-2 h-4 w-4 text-secondary" />
                          <span className="text-secondary font-bold">SUPER ADMIN CONSOLE</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {user.role !== 'admin' && (
                      <DropdownMenuItem onClick={() => {
                        setContactType("Admin");
                        setContactModalOpen(true);
                      }} className="cursor-pointer">
                        <Mail className="mr-2 h-4 w-4" />
                        <span>Contact Admin</span>
                      </DropdownMenuItem>
                    )}
                    {user.role === 'admin' && (
                      <DropdownMenuItem onClick={() => {
                        setContactType("Developer");
                        setContactModalOpen(true);
                      }} className="cursor-pointer">
                        <Code className="mr-2 h-4 w-4" />
                        <span>Contact Developer</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="bg-border/50" />
                    <DropdownMenuItem onClick={() => logout()} className="text-red-400 cursor-pointer focus:text-red-400 focus:bg-red-400/10">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button asChild className="rounded-full font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,243,255,0.3)]">
                <Link href="/auth">Sign In</Link>
              </Button>
            )}
          </nav>

        </div>
      </header >

      {/* Main Content */}
      <main className="flex-1 responsive-container py-6 md:py-10 relative safe-bottom">
        {settings?.backgroundImage && (
          <div 
            className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat opacity-25 transition-all duration-1000"
            style={{ backgroundImage: `url(${settings.backgroundImage})` }}
          />
        )}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background opacity-50 pointer-events-none"></div>
        {settings?.backgroundEffect === 'matrix-rain' && (
          <MatrixRain color={settings.primaryColor || '#00ff9f'} />
        )}
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-primary/20 bg-black/50 py-6 md:py-0">
        <div className="container flex flex-col items-center pl-4 pr-4 justify-between gap-4 md:h-16 md:flex-row px-4 md:px-6">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            &copy; {settings?.appName || "Brog Tools"} &bull; Built for Ethical Hackers & Cybersecurity Learners <span className="text-primary glow">👾</span>
          </p>
        </div>
      </footer>
      <ContactModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        recipient={contactType}
      />
    </div>
  );
}
