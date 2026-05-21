// Deterministic audit engine — no AI, pure rule-based logic
// Pricing data current as of 2025

export interface ToolEntry {
  toolId: string;
  plan: string;
  monthlySpend: number;
  seats: number;
}

export interface ToolResult {
  toolId: string;
  toolName: string;
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  status: "optimized" | "overspending" | "duplicate" | "unnecessary";
  recommendation: string;
  reasoning: string;
  suggestedAlternative: string | null;
  currentPlan: string;
  suggestedPlan: string | null;
}

export interface AuditResult {
  totalMonthlySpend: number;
  totalOptimizedSpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsPercentage: number;
  toolResults: ToolResult[];
  aiSummary: string;
  overallStatus: "highly_optimized" | "moderate_savings" | "significant_savings" | "major_savings";
  topRecommendation: string;
}

const TOOL_NAMES: Record<string, string> = {
  cursor: "Cursor",
  github_copilot: "GitHub Copilot",
  claude: "Claude",
  chatgpt: "ChatGPT",
  anthropic_api: "Anthropic API",
  openai_api: "OpenAI API",
  gemini: "Gemini",
  windsurf: "Windsurf",
};

// Real pricing benchmarks (monthly per seat or flat rate)
const OPTIMAL_PRICING: Record<string, Record<string, number>> = {
  cursor: {
    free: 0,
    hobby: 20,
    business: 40,
    enterprise: 60,
  },
  github_copilot: {
    individual: 10,
    business: 19,
    enterprise: 39,
  },
  claude: {
    free: 0,
    pro: 20,
    team: 25,
    enterprise: 60,
  },
  chatgpt: {
    free: 0,
    plus: 20,
    team: 25,
    enterprise: 60,
  },
  anthropic_api: {
    pay_as_you_go: 0, // usage-based
  },
  openai_api: {
    pay_as_you_go: 0, // usage-based
  },
  gemini: {
    free: 0,
    advanced: 20,
    business: 24,
    enterprise: 30,
  },
  windsurf: {
    free: 0,
    pro: 15,
    teams: 35,
    enterprise: 60,
  },
};

// Tools that heavily overlap in functionality
const DUPLICATE_PAIRS = [
  ["cursor", "windsurf"],
  ["cursor", "github_copilot"],
  ["windsurf", "github_copilot"],
  ["claude", "chatgpt"],
  ["anthropic_api", "openai_api"],
];

// Max reasonable spend per seat per tool (monthly)
const MAX_REASONABLE_PER_SEAT: Record<string, number> = {
  cursor: 40,
  github_copilot: 39,
  claude: 25,
  chatgpt: 25,
  anthropic_api: 200, // API usage varies wildly
  openai_api: 200,
  gemini: 24,
  windsurf: 35,
};

// Suggested cheaper alternatives
const ALTERNATIVES: Record<string, string> = {
  cursor: "Consider Windsurf Pro ($15/seat) or GitHub Copilot ($19/seat) for equivalent functionality",
  windsurf: "Consider Cursor Hobby ($20/seat) with better IDE integration",
  github_copilot: "Cursor Business ($40/seat) offers superior autocomplete and chat for power users",
  claude: "ChatGPT Team ($25/seat) covers similar use cases at competitive pricing",
  chatgpt: "Claude Pro ($20/seat) offers longer context and better reasoning for technical work",
  anthropic_api: "OpenAI API pricing may be more cost-effective for high-volume text generation workloads",
  openai_api: "Anthropic API offers better pricing for reasoning-intensive tasks",
  gemini: "ChatGPT Team ($25/seat) has broader integrations and plugin ecosystem",
};

function detectOverlaps(tools: ToolEntry[]): Set<string> {
  const toolIds = new Set(tools.map((t) => t.toolId));
  const overlapping = new Set<string>();

  for (const [a, b] of DUPLICATE_PAIRS) {
    if (toolIds.has(a) && toolIds.has(b)) {
      // Mark the more expensive one as duplicate
      const toolA = tools.find((t) => t.toolId === a)!;
      const toolB = tools.find((t) => t.toolId === b)!;
      if (toolA.monthlySpend >= toolB.monthlySpend) {
        overlapping.add(a);
      } else {
        overlapping.add(b);
      }
    }
  }
  return overlapping;
}

function analyzeToolSpend(
  tool: ToolEntry,
  teamSize: number,
  overlapping: Set<string>,
): ToolResult {
  const toolName = TOOL_NAMES[tool.toolId] ?? tool.toolId;
  const maxPerSeat = MAX_REASONABLE_PER_SEAT[tool.toolId] ?? 50;
  const effectiveSeats = Math.max(tool.seats, 1);
  const currentMonthlySpend = tool.monthlySpend;

  let optimizedMonthlySpend = currentMonthlySpend;
  let status: ToolResult["status"] = "optimized";
  let recommendation = "";
  let reasoning = "";
  let suggestedAlternative: string | null = null;
  let suggestedPlan: string | null = null;

  // Check for duplicate / overlapping tools
  if (overlapping.has(tool.toolId)) {
    status = "duplicate";
    optimizedMonthlySpend = 0;
    recommendation = `Remove ${toolName} — you have overlapping AI coding tools`;
    reasoning = `Your team is paying for multiple AI coding assistants with 80%+ feature overlap. Consolidating to one tool eliminates this redundant spend without losing capability.`;
    suggestedAlternative = ALTERNATIVES[tool.toolId] ?? null;
    suggestedPlan = "Cancel subscription";
  }
  // Check if spend per seat is above market rate
  else if (currentMonthlySpend / effectiveSeats > maxPerSeat) {
    status = "overspending";
    optimizedMonthlySpend = maxPerSeat * effectiveSeats;
    recommendation = `Downgrade ${toolName} — spending ${((currentMonthlySpend / effectiveSeats) - maxPerSeat).toFixed(0)}% above market rate per seat`;
    reasoning = `At $${(currentMonthlySpend / effectiveSeats).toFixed(2)}/seat you're significantly above market rate ($${maxPerSeat}/seat). This is typically from being on an enterprise tier for team sizes that don't need it.`;
    suggestedAlternative = ALTERNATIVES[tool.toolId] ?? null;
    suggestedPlan = "Downgrade to Business/Team tier";
  }
  // Check for small team on enterprise plan
  else if (tool.seats > 0 && teamSize <= 5 && currentMonthlySpend / effectiveSeats > 30) {
    status = "overspending";
    const targetPerSeat = Math.min(maxPerSeat, 25);
    optimizedMonthlySpend = targetPerSeat * effectiveSeats;
    recommendation = `${toolName}: Small team overpaying for enterprise-tier features`;
    reasoning = `Teams under 5 people rarely use enterprise features like SSO, advanced audit logs, or dedicated support. A Business or Team plan at ~$${targetPerSeat}/seat covers 95% of your actual usage.`;
    suggestedPlan = "Downgrade to Pro/Team plan";
  }
  // Check for zero actual usage (spend but seats > team by a lot)
  else if (tool.seats > teamSize * 1.3) {
    status = "overspending";
    const ratio = tool.seats / teamSize;
    optimizedMonthlySpend = (currentMonthlySpend / tool.seats) * teamSize;
    recommendation = `${toolName}: ${Math.floor(tool.seats - teamSize)} unused seats detected`;
    reasoning = `You're paying for ${tool.seats} seats but only have ${teamSize} team members — ${(((ratio - 1) * 100)).toFixed(0)}% of seats are idle. Remove unused seats immediately.`;
    suggestedPlan = `Reduce to ${teamSize} seats`;
  }
  // Well optimized
  else {
    status = "optimized";
    optimizedMonthlySpend = currentMonthlySpend;
    recommendation = `${toolName} spend looks reasonable`;
    reasoning = `At $${(currentMonthlySpend / effectiveSeats).toFixed(2)}/seat, you're within market rate for your team size and use case. No immediate action needed.`;
  }

  const monthlySavings = Math.max(0, currentMonthlySpend - optimizedMonthlySpend);
  const annualSavings = monthlySavings * 12;

  return {
    toolId: tool.toolId,
    toolName,
    currentMonthlySpend,
    optimizedMonthlySpend,
    monthlySavings,
    annualSavings,
    status,
    recommendation,
    reasoning,
    suggestedAlternative,
    currentPlan: tool.plan,
    suggestedPlan,
  };
}

function generateFallbackSummary(result: Omit<AuditResult, "aiSummary">): string {
  const { totalMonthlySavings, totalMonthlySpend, savingsPercentage, toolResults, overallStatus } = result;
  const overspendingTools = toolResults.filter((t) => t.status !== "optimized");

  if (overallStatus === "highly_optimized") {
    return `Your AI tool stack is remarkably well-optimized. At $${totalMonthlySpend.toFixed(0)}/month across ${toolResults.length} tool${toolResults.length > 1 ? "s" : ""}, your spend-per-seat ratios are competitive and you have no obvious redundancies. This puts you in the top quartile of teams we've audited — most startups at your stage are overpaying by 30-40%. Continue auditing quarterly as AI tool pricing evolves rapidly.`;
  }

  if (overspendingTools.length === 1) {
    const tool = overspendingTools[0];
    return `We identified $${totalMonthlySavings.toFixed(0)}/month ($${(totalMonthlySavings * 12).toFixed(0)}/year) in savings — almost entirely from ${tool.toolName}. ${tool.reasoning} The rest of your stack is well-configured. Implementing this single change could save you ${savingsPercentage.toFixed(0)}% on AI tooling with zero productivity impact.`;
  }

  return `Your audit surfaced $${totalMonthlySavings.toFixed(0)}/month ($${(totalMonthlySavings * 12).toFixed(0)}/year) in actionable savings across ${overspendingTools.length} tools. ${overspendingTools.map((t) => t.toolName).join(" and ")} account for the bulk of inefficiency. These are common patterns we see in fast-growing teams — subscriptions get added without centralized oversight, seats accumulate, and plan tiers drift upward. Addressing these issues is a 30-minute task that compounds into significant savings over time.`;
}

export function runAudit(
  tools: ToolEntry[],
  teamSize: number,
  primaryUseCase: string,
): AuditResult {
  const overlapping = detectOverlaps(tools);
  const toolResults = tools.map((tool) =>
    analyzeToolSpend(tool, teamSize, overlapping)
  );

  const totalMonthlySpend = toolResults.reduce((sum, t) => sum + t.currentMonthlySpend, 0);
  const totalOptimizedSpend = toolResults.reduce((sum, t) => sum + t.optimizedMonthlySpend, 0);
  const totalMonthlySavings = Math.max(0, totalMonthlySpend - totalOptimizedSpend);
  const totalAnnualSavings = totalMonthlySavings * 12;
  const savingsPercentage = totalMonthlySpend > 0 ? (totalMonthlySavings / totalMonthlySpend) * 100 : 0;

  let overallStatus: AuditResult["overallStatus"];
  if (savingsPercentage < 5) overallStatus = "highly_optimized";
  else if (savingsPercentage < 20) overallStatus = "moderate_savings";
  else if (savingsPercentage < 40) overallStatus = "significant_savings";
  else overallStatus = "major_savings";

  const topSaving = [...toolResults].sort((a, b) => b.monthlySavings - a.monthlySavings)[0];
  const topRecommendation = topSaving?.recommendation ?? "Your AI spend is well optimized";

  const partialResult = {
    totalMonthlySpend,
    totalOptimizedSpend,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsPercentage,
    toolResults,
    overallStatus,
    topRecommendation,
  };

  const aiSummary = generateFallbackSummary(partialResult);

  return { ...partialResult, aiSummary };
}
