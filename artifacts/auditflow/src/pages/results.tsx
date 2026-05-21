import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Copy, ExternalLink, TrendingDown, TrendingUp, Zap } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Navbar } from "@/components/Navbar";
import { useGetAudit, getGetAuditQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

function AnimatedCounter({ value, prefix = "$", decimals = 0 }: { value: number; prefix?: string; decimals?: number }) {
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current || value === 0) return;
    started.current = true;
    let start = 0;
    const duration = 1400;
    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(eased * value);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.floor(display).toLocaleString();
  return <span>{prefix}{formatted}</span>;
}

const STATUS_COLORS: Record<string, string> = {
  optimized: "#22c55e",
  overspending: "#f59e0b",
  duplicate: "#ef4444",
  unnecessary: "#8b5cf6",
};

const STATUS_LABELS: Record<string, string> = {
  optimized: "Optimized",
  overspending: "Overspending",
  duplicate: "Duplicate",
  unnecessary: "Unnecessary",
};

const CHART_COLORS = ["#7c3aed", "#06b6d4", "#f59e0b", "#ef4444", "#10b981", "#6366f1", "#d97706", "#2563eb"];

export default function ResultsPage() {
  const { auditId } = useParams();
  const { toast } = useToast();
  const id = auditId ? parseInt(auditId, 10) : 0;
  const [chartLoaded, setChartLoaded] = useState(false);

  const { data: audit, isLoading, error } = useGetAudit(id, {
    query: { enabled: !!id, queryKey: getGetAuditQueryKey(id) },
  });

  useEffect(() => {
    if (audit) setTimeout(() => setChartLoaded(true), 100);
  }, [audit]);

  const handleShare = () => {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    const url = `${window.location.origin}${base}/report/${audit?.shareToken}`;
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "Link copied", description: "Public report URL copied to clipboard." });
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-16 px-6 max-w-6xl mx-auto space-y-8">
          <Skeleton className="h-16 w-1/3" />
          <div className="grid grid-cols-3 gap-6">
            <Skeleton className="h-40 rounded-3xl" />
            <Skeleton className="h-40 rounded-3xl" />
            <Skeleton className="h-40 rounded-3xl" />
          </div>
          <Skeleton className="h-96 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <p className="text-muted-foreground text-lg">Audit not found.</p>
          <Link href="/audit"><Button className="mt-6 glass">Run New Audit</Button></Link>
        </div>
      </div>
    );
  }

  const results = audit.results;
  const isHighSavings = results.savingsPercentage >= 20;
  const isOptimized = results.overallStatus === "highly_optimized";

  const pieData = results.toolResults.map((t, i) => ({
    name: t.toolName,
    value: t.currentMonthlySpend,
    color: CHART_COLORS[i % CHART_COLORS.length],
  }));

  const barData = results.toolResults
    .filter((t) => t.currentMonthlySpend > 0)
    .map((t) => ({
      name: t.toolName.split(" ")[0],
      current: t.currentMonthlySpend,
      optimized: t.optimizedMonthlySpend,
    }));

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <Navbar />
      
      {/* Background Layering */}
      <div 
        className="absolute inset-0 pointer-events-none -z-20 opacity-30 dark:opacity-10"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-violet-600/10 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div className="pt-32 pb-24 px-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-violet-500/20 to-cyan-500/20 border border-white/10 text-xs font-bold text-white mb-4">
              Audit Complete
            </div>
            <h1 className="text-5xl font-display font-bold tracking-tight text-white mb-2">
              {isOptimized ? "You're well optimized" : (
                <>Save <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 glow-green">${Math.floor(results.totalMonthlySavings).toLocaleString()}/mo</span></>
              )}
            </h1>
            <p className="text-xl text-muted-foreground">
              {audit.companyName ? `${audit.companyName} · ` : ""}{audit.teamSize}-person team · {results.toolResults.length} tools analyzed
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="lg" onClick={handleShare} className="glass gap-2 rounded-full border-white/10 hover:bg-white/10" data-testid="button-share-report">
              <Copy className="w-4 h-4" /> Share
            </Button>
            <Link href="/audit">
              <Button size="lg" className="glass bg-white/10 gap-2 rounded-full border-white/10 hover:bg-white/20 text-white" data-testid="button-new-audit">
                New Audit <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid sm:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-3xl glass relative overflow-hidden group hover:glow-primary"
            data-testid="card-monthly-savings"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-cyan-500" />
            <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Monthly savings</div>
            <div className="text-5xl font-display font-bold text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.3)]">
              <AnimatedCounter value={results.totalMonthlySavings} />
            </div>
            <div className="text-sm text-white/50 mt-2">of ${results.totalMonthlySpend.toLocaleString()} total spend</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ delay: 0.15 }}
            className="p-8 rounded-3xl glass relative overflow-hidden group hover:glow-primary"
            data-testid="card-annual-savings"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-cyan-500" />
            <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Annual savings</div>
            <div className="text-5xl font-display font-bold text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.3)]">
              <AnimatedCounter value={results.totalAnnualSavings} />
            </div>
            <div className="text-sm text-white/50 mt-2">compounded over 12 months</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ delay: 0.2 }}
            className="p-8 rounded-3xl glass relative overflow-hidden group hover:glow-primary"
            data-testid="card-savings-pct"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-cyan-500" />
            <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Savings rate</div>
            <div className={`text-5xl font-display font-bold drop-shadow-md ${isOptimized ? "text-green-400" : isHighSavings ? "text-orange-400" : "text-yellow-400"}`}>
              <AnimatedCounter value={results.savingsPercentage} prefix="" decimals={1} />%
            </div>
            <div className="text-sm text-white/50 mt-2">
              {isOptimized ? "Top quartile — excellent" : isHighSavings ? "Significant waste detected" : "Moderate optimization potential"}
            </div>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="p-8 rounded-3xl glass bg-white/2 relative">
            <h3 className="font-bold text-lg mb-6 text-white">Spend breakdown</h3>
            <div className="relative">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={4} dataKey="value" stroke="none">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`$${v}/mo`, ""]} contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground uppercase">Total</div>
                  <div className="text-2xl font-bold text-white">${Math.floor(results.totalMonthlySpend).toLocaleString()}</div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 mt-6 justify-center">
              {pieData.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-white/80 font-medium">
                  <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                  {item.name}
                </div>
              ))}
            </div>
          </div>

          <div className="p-8 rounded-3xl glass bg-white/2">
            <h3 className="font-bold text-lg mb-6 text-white">Current vs. optimized</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} barSize={20} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#888' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#888' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => [`$${v}/mo`, ""]} cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '8px' }} />
                {chartLoaded && (
                  <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transformOrigin="bottom">
                    <Bar dataKey="current" fill="#7c3aed" radius={[6, 6, 0, 0]} name="Current" />
                    <Bar dataKey="optimized" fill="#22c55e" radius={[6, 6, 0, 0]} name="Optimized" />
                  </motion.g>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Per-tool breakdown */}
        <div className="mb-12">
          <h2 className="text-3xl font-display font-bold mb-8 text-white">Per-tool analysis</h2>
          <div className="grid gap-4">
            {results.toolResults.map((tool, i) => (
              <motion.div
                key={tool.toolId}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                whileHover={{ scale: 1.01, boxShadow: `0 0 15px 0 ${STATUS_COLORS[tool.status]}30` }}
                className="p-6 rounded-2xl glass flex flex-col md:flex-row gap-6 border-l-4 transition-all"
                style={{ borderLeftColor: STATUS_COLORS[tool.status] }}
                data-testid={`card-tool-${tool.toolId}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-white">{tool.toolName}</h3>
                    <span className="text-xs px-3 py-1 rounded-full font-bold" style={{
                      background: `${STATUS_COLORS[tool.status]}20`,
                      color: STATUS_COLORS[tool.status],
                    }}>
                      {STATUS_LABELS[tool.status]}
                    </span>
                  </div>
                  <p className="text-base text-white/80 mb-4">{tool.recommendation}</p>
                  <div className="bg-black/40 rounded-xl p-4 text-sm text-white/60 leading-relaxed border border-white/5">
                    {tool.reasoning}
                  </div>
                  {tool.suggestedAlternative && (
                    <div className="mt-4 text-sm text-violet-400 flex items-center gap-2 font-medium">
                      <TrendingDown className="w-4 h-4 flex-shrink-0" />
                      Consider switching to: {tool.suggestedAlternative}
                    </div>
                  )}
                </div>
                <div className="md:w-48 text-right flex flex-col justify-center bg-white/5 rounded-xl p-4 border border-white/5">
                  <div className="text-3xl font-display font-bold">
                    {tool.monthlySavings > 0 ? (
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
                        +${tool.monthlySavings.toFixed(0)}/mo
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </div>
                  <div className="text-sm text-white/50 mt-1">${tool.currentMonthlySpend}/mo current</div>
                  
                  {tool.currentMonthlySpend > 0 && (
                     <div className="mt-4 w-full bg-black/50 h-2 rounded-full overflow-hidden">
                       <div className="h-full rounded-full" style={{ 
                         width: `${Math.max(10, (tool.optimizedMonthlySpend / tool.currentMonthlySpend) * 100)}%`,
                         background: tool.optimizedMonthlySpend < tool.currentMonthlySpend ? '#22c55e' : '#7c3aed'
                       }} />
                     </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* AI Summary */}
        <div className="mb-12 p-8 rounded-3xl glass gradient-border relative overflow-hidden glow-primary">
          <div className="absolute inset-0 animate-shimmer opacity-20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center border border-violet-500/30">
                <Zap className="w-4 h-4 text-violet-400" />
              </div>
              <h3 className="font-bold text-lg text-white">AI-Generated Summary</h3>
            </div>
            <p className="text-lg text-white/80 leading-relaxed font-medium">{results.aiSummary}</p>
          </div>
        </div>

        {/* CTA */}
        {isHighSavings ? (
          <div className="p-10 rounded-3xl noise bg-gradient-to-br from-orange-600/90 to-red-600/90 border border-orange-400/30 shadow-2xl shadow-orange-500/20 text-white">
            <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0 backdrop-blur-md border border-white/20">
                <TrendingUp className="w-10 h-10 text-white drop-shadow-md" />
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-display font-bold mb-3 drop-shadow-sm">Significant savings opportunity detected</h3>
                <p className="text-lg text-white/90 mb-6">
                  With ${Math.floor(results.totalAnnualSavings).toLocaleString()} in annual savings on the table, it may be worth a 20-minute consultation to build an implementation plan.
                </p>
                <Button size="lg" className="gap-2 bg-white text-orange-600 hover:bg-white/90 font-bold text-lg px-8 rounded-full shadow-lg" data-testid="button-consultation-cta">
                  Book Free Consultation <ExternalLink className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        ) : isOptimized ? (
          <div className="p-10 rounded-3xl bg-gradient-to-br from-green-600/20 to-emerald-600/20 border border-green-500/30 flex flex-col md:flex-row items-center gap-6 text-center md:text-left glass">
            <CheckCircle2 className="w-16 h-16 text-green-400 flex-shrink-0 glow-green rounded-full" />
            <div>
              <h3 className="text-2xl font-bold mb-2 text-white">Your stack is well-optimized</h3>
              <p className="text-lg text-white/70">You're already in the top quartile. Run another audit in 90 days — AI tool pricing changes frequently.</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
