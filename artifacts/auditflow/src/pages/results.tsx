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

const CHART_COLORS = ["#7c3aed", "#6d28d9", "#8b5cf6", "#a78bfa", "#c4b5fd", "#5b21b6", "#4c1d95", "#ddd6fe"];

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
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] text-[11px] font-medium text-white/50 mb-4 tracking-wide">
              Audit Complete
            </div>
            <h1 className="text-5xl font-display font-semibold tracking-[-0.04em] text-white mb-2">
              {isOptimized ? "You're well optimized" : (
                <>Save <span className="text-gradient">${Math.floor(results.totalMonthlySavings).toLocaleString()}/mo</span></>
              )}
            </h1>
            <p className="text-lg text-white/45">
              {audit.companyName ? `${audit.companyName} · ` : ""}{audit.teamSize}-person team · {results.toolResults.length} tools analyzed
            </p>
          </div>
          <div className="flex gap-2.5">
            <Button variant="outline" size="sm" onClick={handleShare} className="gap-2 bg-white/[0.04] border border-white/[0.08] text-white/70 hover:bg-white/[0.07] rounded-xl transition-colors" data-testid="button-share-report">
              <Copy className="w-3.5 h-3.5" /> Share
            </Button>
            <Link href="/audit">
              <Button size="sm" className="bg-violet-600 hover:bg-violet-500 gap-2 rounded-xl text-white transition-colors" data-testid="button-new-audit">
                New Audit <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          {[
            {
              label: "Monthly Savings",
              value: <AnimatedCounter value={results.totalMonthlySavings} />,
              sub: `of $${results.totalMonthlySpend.toLocaleString()} total spend`,
              testId: "card-monthly-savings",
              delay: 0.1,
            },
            {
              label: "Annual Savings",
              value: <AnimatedCounter value={results.totalAnnualSavings} />,
              sub: "compounded over 12 months",
              testId: "card-annual-savings",
              delay: 0.15,
            },
            {
              label: "Savings Rate",
              value: <><AnimatedCounter value={results.savingsPercentage} prefix="" decimals={1} />%</>,
              sub: isOptimized ? "Top quartile — excellent" : isHighSavings ? "Significant waste detected" : "Moderate potential",
              testId: "card-savings-pct",
              delay: 0.2,
            },
          ].map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: card.delay }}
              className="p-7 rounded-2xl bg-white/[0.025] border border-white/[0.06] relative overflow-hidden"
              data-testid={card.testId}
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-violet-500/25" />
              <div className="text-[11px] font-semibold text-white/35 uppercase tracking-[0.12em] mb-4">{card.label}</div>
              <div className="text-4xl font-display font-semibold text-white">{card.value}</div>
              <div className="text-xs text-white/35 mt-2">{card.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-5 mb-10">
          <div className="p-7 rounded-2xl bg-white/[0.025] border border-white/[0.06] relative">
            <h3 className="text-sm font-semibold text-white/75 mb-6 uppercase tracking-wider">Spend breakdown</h3>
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

          <div className="p-7 rounded-2xl bg-white/[0.025] border border-white/[0.06]">
            <h3 className="text-sm font-semibold text-white/75 mb-6 uppercase tracking-wider">Current vs. optimized</h3>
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
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-white/75 mb-5 uppercase tracking-wider text-sm">Per-tool analysis</h2>
          <div className="grid gap-3">
            {results.toolResults.map((tool, i) => (
              <motion.div
                key={tool.toolId}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i }}
                className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.055] flex flex-col md:flex-row gap-6 border-l-2 transition-colors duration-500 hover:bg-white/[0.03]"
                style={{ borderLeftColor: `${STATUS_COLORS[tool.status]}50` }}
                data-testid={`card-tool-${tool.toolId}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <h3 className="text-base font-semibold text-white/90">{tool.toolName}</h3>
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wide" style={{
                      background: `${STATUS_COLORS[tool.status]}12`,
                      color: `${STATUS_COLORS[tool.status]}cc`,
                      border: `1px solid ${STATUS_COLORS[tool.status]}20`,
                    }}>
                      {STATUS_LABELS[tool.status]}
                    </span>
                  </div>
                  <p className="text-sm text-white/60 mb-3 leading-[1.75]">{tool.recommendation}</p>
                  <div className="bg-white/[0.025] rounded-xl p-3.5 text-sm text-white/40 leading-[1.75] border border-white/[0.04]">
                    {tool.reasoning}
                  </div>
                  {tool.suggestedAlternative && (
                    <div className="mt-3 text-xs text-violet-400/70 flex items-center gap-1.5">
                      <TrendingDown className="w-3.5 h-3.5 flex-shrink-0" />
                      Consider: {tool.suggestedAlternative}
                    </div>
                  )}
                </div>
                <div className="md:w-44 text-right flex flex-col justify-center bg-white/[0.02] rounded-xl p-4 border border-white/[0.04]">
                  <div className="text-2xl font-semibold font-display">
                    {tool.monthlySavings > 0 ? (
                      <span className="text-emerald-400/80">+${tool.monthlySavings.toFixed(0)}/mo</span>
                    ) : (
                      <span className="text-white/25">—</span>
                    )}
                  </div>
                  <div className="text-xs text-white/35 mt-1">${tool.currentMonthlySpend}/mo current</div>
                  {tool.currentMonthlySpend > 0 && (
                    <div className="mt-3.5 w-full bg-white/[0.05] h-1.5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-violet-500/50" style={{
                        width: `${Math.max(10, (tool.optimizedMonthlySpend / tool.currentMonthlySpend) * 100)}%`,
                      }} />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* AI Summary */}
        <div className="mb-10 p-7 rounded-2xl bg-white/[0.02] border border-white/[0.06] border-l-2 border-l-violet-500/30">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-violet-400/80" />
            </div>
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">AI-Generated Summary</h3>
          </div>
          <p className="text-base text-white/70 leading-[1.75]">{results.aiSummary}</p>
        </div>

        {/* CTA */}
        {isHighSavings ? (
          <div className="p-8 rounded-2xl bg-amber-500/[0.06] border border-amber-500/[0.12] flex flex-col md:flex-row items-start gap-6">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/15 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-5 h-5 text-amber-400/80" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white/85 mb-2">Significant savings opportunity detected</h3>
              <p className="text-sm text-white/45 mb-5 leading-[1.75]">
                With ${Math.floor(results.totalAnnualSavings).toLocaleString()} in annual savings on the table, it may be worth a short consultation to build an implementation plan.
              </p>
              <Button size="sm" className="bg-violet-600 hover:bg-violet-500 gap-2 rounded-xl text-white transition-colors" data-testid="button-consultation-cta">
                Book Free Consultation <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ) : isOptimized ? (
          <div className="p-8 rounded-2xl bg-emerald-500/[0.04] border border-emerald-500/[0.1] flex items-start gap-5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400/70 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-semibold text-white/80 mb-1.5">Your stack is well-optimized</h3>
              <p className="text-sm text-white/45 leading-[1.75]">You're already in the top quartile. Run another audit in 90 days — AI tool pricing changes frequently.</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
