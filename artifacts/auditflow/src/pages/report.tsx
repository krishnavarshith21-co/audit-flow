import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, TrendingDown, Zap } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetReport, getGetReportQueryKey } from "@workspace/api-client-react";

const CHART_COLORS = ["#7c3aed", "#2563eb", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#d97706", "#6366f1"];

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

export default function ReportPage() {
  const { shareToken } = useParams();

  const { data: report, isLoading, error } = useGetReport(shareToken ?? "", {
    query: { enabled: !!shareToken, queryKey: getGetReportQueryKey(shareToken ?? "") },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-3xl w-full px-6 space-y-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-center px-6">
        <div>
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Zap className="w-6 h-6 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-display font-bold mb-2">Report not found</h2>
          <p className="text-muted-foreground text-sm mb-6">This report may have expired or the link is incorrect.</p>
          <Link href="/audit">
            <Button className="gap-2">Run Your Own Audit <ArrowRight className="w-4 h-4" /></Button>
          </Link>
        </div>
      </div>
    );
  }

  const results = report.results;
  const isOptimized = results.overallStatus === "highly_optimized";

  const pieData = results.toolResults.map((t, i) => ({
    name: t.toolName,
    value: t.currentMonthlySpend,
    color: CHART_COLORS[i % CHART_COLORS.length],
  }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border/40 bg-card/30 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold tracking-tight">AuditFlow</span>
            <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium">AI</span>
          </div>
          <Link href="/audit">
            <Button size="sm" className="gap-2" data-testid="link-run-own-audit">
              Run Your Audit <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">AI Spend Audit Report</div>
          <h1 className="text-4xl font-display font-bold tracking-tight mb-2">
            {report.companyName ? `${report.companyName}'s AI Audit` : "AI Tool Spend Audit"}
          </h1>
          <p className="text-muted-foreground">
            {report.teamSize}-person team · {results.toolResults.length} tools analyzed · {new Date(report.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </motion.div>

        {/* Key metrics */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Monthly savings", value: `$${Math.floor(results.totalMonthlySavings).toLocaleString()}`, sub: `of $${results.totalMonthlySpend}/mo`, color: "text-green-400" },
            { label: "Annual savings", value: `$${Math.floor(results.totalAnnualSavings).toLocaleString()}`, sub: "over 12 months", color: "text-green-400" },
            { label: "Savings rate", value: `${results.savingsPercentage.toFixed(1)}%`, sub: results.overallStatus.replace(/_/g, " "), color: isOptimized ? "text-green-400" : "text-yellow-400" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="p-6 rounded-2xl border border-border/50 bg-card"
            >
              <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">{stat.label}</div>
              <div className={`text-3xl font-display font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{stat.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Chart */}
        {pieData.length > 0 && (
          <div className="p-6 rounded-2xl border border-border/50 bg-card mb-8">
            <h3 className="font-semibold mb-4 text-sm">Spend breakdown by tool</h3>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`$${v}/mo`, ""]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                    <span>{item.name}</span>
                    <span className="text-foreground font-mono font-medium">${item.value}/mo</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tool results */}
        <div className="mb-8">
          <h2 className="text-xl font-display font-bold mb-4">Tool-by-tool findings</h2>
          <div className="space-y-3">
            {results.toolResults.map((tool, i) => (
              <motion.div
                key={tool.toolId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                className="p-5 rounded-xl border border-border/50 bg-card"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: STATUS_COLORS[tool.status] }} />
                    <span className="font-semibold">{tool.toolName}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{
                      background: `${STATUS_COLORS[tool.status]}15`,
                      color: STATUS_COLORS[tool.status],
                    }}>
                      {STATUS_LABELS[tool.status]}
                    </span>
                  </div>
                  {tool.monthlySavings > 0 && (
                    <span className="text-green-400 font-display font-bold text-sm flex-shrink-0">
                      +${tool.monthlySavings.toFixed(0)}/mo
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{tool.reasoning}</p>
                {tool.suggestedAlternative && (
                  <div className="mt-3 flex items-start gap-1.5 text-xs text-primary">
                    <TrendingDown className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    {tool.suggestedAlternative}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* AI Summary */}
        <div className="p-6 rounded-2xl border border-primary/20 bg-primary/5 mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Summary</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{results.aiSummary}</p>
        </div>

        {/* CTA */}
        <div className="p-6 rounded-2xl border border-border/50 bg-card text-center">
          {isOptimized ? (
            <>
              <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">This team is well-optimized</h3>
              <p className="text-sm text-muted-foreground mb-4">Want to audit your own AI stack? It's free and takes 3 minutes.</p>
            </>
          ) : (
            <>
              <h3 className="font-semibold mb-2">Want to audit your own AI stack?</h3>
              <p className="text-sm text-muted-foreground mb-4">Free, takes 3 minutes, and gives you a shareable report with exact savings amounts.</p>
            </>
          )}
          <Link href="/audit">
            <Button className="gap-2" data-testid="button-cta-run-audit">
              Run Free Audit <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
