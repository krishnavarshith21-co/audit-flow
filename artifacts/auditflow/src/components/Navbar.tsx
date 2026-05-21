import { Link, useLocation } from "wouter";
import { Moon, Sun, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useState, useEffect } from "react";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[rgba(8,8,12,0.85)] backdrop-blur-2xl border-b border-white/[0.055] shadow-[0_1px_0_rgba(255,255,255,0.04)]" : "bg-transparent border-transparent"}`}>
      <div className={`max-w-7xl mx-auto px-6 flex items-center justify-between transition-all duration-300 ${scrolled ? "h-12" : "h-14"}`}>
        <Link href="/" className="flex items-center gap-2 font-semibold text-foreground hover:opacity-80 transition-opacity">
          <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold tracking-tight text-white/90 text-lg">AuditFlow</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 font-semibold border border-violet-500/15">AI</span>
        </Link>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-8 h-8 rounded-full hover:bg-white/10"
            data-testid="button-theme-toggle"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          {location !== "/audit" && (
            <Link href="/audit">
              <Button size="sm" className="bg-violet-600 hover:bg-violet-500 text-white font-medium rounded-lg px-4 border-none" data-testid="link-start-audit">
                Start Audit
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
