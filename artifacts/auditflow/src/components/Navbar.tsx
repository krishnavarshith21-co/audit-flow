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
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-background/60 backdrop-blur-2xl border-b border-white/5 shadow-lg" : "bg-transparent border-transparent"}`}>
      <div className="max-w-7xl mx-auto px-6 h-13 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-foreground hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold tracking-tight text-lg">AuditFlow</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/8 text-violet-400 font-bold border border-violet-500/20">AI</span>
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
              <Button size="sm" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:glow-primary text-white font-medium rounded-full px-5 border-none" data-testid="link-start-audit">
                Start Audit
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
