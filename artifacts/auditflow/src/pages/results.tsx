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

const CHART_COLORS = ["#7c3aed", "#2563eb", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#d97706", "#6366f1"];

export default function ResultsPage() {
  const { auditId } = useParams();
  const { toast } = useToast();
  const id = auditId ? parseInt(auditId, 10) : 0;

  const { data: audit, isLoading, error } = useGetAudit(id, {
    query: { enabled: !!id, queryKey: getGetAuditQueryKey(id) },
  });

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
        <div className="pt-24 pb-16 px-6 max-w-5xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-48 w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <p className="text-muted-foreground">Audit not found.</p>
          <Link href="/audit"><Button className="mt-4">Run New Audit</Button></Link>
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
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="pt-20 pb-16 px-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="py-10 border-b border-border/40 mb-8 flex items-start justify-between gap-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">Audit Complete</div>
            <h1 className="text-4xl font-display font-bold tracking-tight mb-2">
              {isOptimized ? "You're well optimized" : `Save $${Math.floor(results.totalMonthlySavings).toLocaleString()}/mo`}
            </h1>
            <p className="text-muted-foreground">
              {audit.companyName ? `${audit.companyName} · ` : ""}{audit.teamSize}-person team · {results.toolResults.length} tools analyzed
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button variant="outline" size="sm" onClick={handleShare} className="gap-2" data-testid="button-share-report">
              <Copy className="w-3.5 h-3.5" />
              Share
            </Button>
            <Link href="/audit">
              <Button size="sm" className="gap-2" data-testid="button-new-audit">
                New Audit <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-2xl border border-border/50 bg-card"
            data-testid="card-monthly-savings"
          >
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Monthly savings</div>
            <div className="text-3xl font-display font-bold text-green-400">
              <AnimatedCounter value={results.totalMonthlySavings} />
            </div>
            <div className="text-xs text-muted-foreground mt-1">of ${results.totalMonthlySpend.toLocaleString()} total spend</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="p-6 rounded-2xl border border-border/50 bg-card"
            data-testid="card-annual-savings"
          >
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Annual savings</div>
            <div className="text-3xl font-display font-bold text-green-400">
              <AnimatedCounter value={results.totalAnnualSavings} />
            </div>
            <div className="text-xs text-muted-foreground mt-1">compounded over 12 months</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-2xl border border-border/50 bg-card"
            data-testid="card-savings-pct"
          >
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Savings rate</div>
            <div className={`text-3xl font-display font-bold ${isOptimized ? "text-green-400" : isHighSavings ? "text-orange-400" : "text-yellow-400"}`}>
              <AnimatedCounter value={results.savingsPercentage} prefix="" decimals={1} />%
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {isOptimized ? "Top quartile — excellent" : isHighSavings ? "Significant waste detected" : "Moderate optimization potential"}
            </div>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="p-6 rounded-2xl border border-border/50 bg-card">
            <h3 className="font-semibold mb-4 text-sm">Spend breakdown</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [`$${v}/mo`, ""]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 mt-2">
              {pieData.map((item, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                  {item.name}
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-border/50 bg-card">
            <h3 className="font-semibold mb-4 text-sm">Current vs. optimized</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={14}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [`$${v}/mo`, ""]} />
                <Bar dataKey="current" fill="#7c3aed" radius={[4, 4, 0, 0]} name="Current" />
                <Bar dataKey="optimized" fill="#22c55e" radius={[4, 4, 0, 0]} name="Optimized" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Per-tool breakdown */}
        <div className="mb-8">
          <h2 className="text-xl font-display font-bold mb-4">Per-tool analysis</h2>
          <div className="space-y-3">
            {results.toolResults.map((tool, i) => (
              <motion.div
                key={tool.toolId}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                className="p-5 rounded-xl border border-border/50 bg-card"
                data-testid={`card-tool-${tool.toolId}`}
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[tool.status] }} />
                      <h3 className="font-semibold">{tool.toolName}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium`} style={{
                        background: `${STATUS_COLORS[tool.status]}15`,
                        color: STATUS_COLORS[tool.status],
                      }}>
                        {STATUS_LABELS[tool.status]}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{tool.recommendation}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-lg font-display font-bold">
                      {tool.monthlySavings > 0 ? (
                        <span className="text-green-400">+${tool.monthlySavings.toFixed(0)}/mo</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">${tool.currentMonthlySpend}/mo current</div>
                  </div>
                </div>

                <div className="bg-muted/30 rounded-lg p-3 text-xs text-muted-foreground leading-relaxed">
                  {tool.reasoning}
                </div>

                {tool.suggestedAlternative && (
                  <div className="mt-3 text-xs text-primary flex items-start gap-1.5">
                    <TrendingDown className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    {tool.suggestedAlternative}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* AI Summary */}
        <div className="mb-8 p-6 rounded-2xl border border-primary/20 bg-primary/5">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">AI-Generated Summary</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{results.aiSummary}</p>
        </div>

        {/* CTA */}
        {isHighSavings ? (
          <div className="p-6 rounded-2xl border border-orange-500/20 bg-orange-500/5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Significant savings opportunity detected</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  With ${Math.floor(results.totalAnnualSavings).toLocaleString()} in annual savings on the table, it may be worth a 20-minute consultation to build an implementation plan.
                </p>
                <Button className="gap-2 bg-orange-500 hover:bg-orange-500/90 text-white" data-testid="button-consultation-cta">
                  Book Free Consultation <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ) : isOptimized ? (
          <div className="p-6 rounded-2xl border border-green-500/20 bg-green-500/5 flex items-center gap-4">
            <CheckCircle2 className="w-8 h-8 text-green-400 flex-shrink-0" />
            <div>
              <h3 className="font-semibold mb-1">Your stack is well-optimized</h3>
              <p className="text-sm text-muted-foreground">You're already in the top quartile. Run another audit in 90 days — AI tool pricing changes frequently.</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
