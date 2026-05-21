import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, auditsTable } from "@workspace/db";
import {
  CreateAuditBody,
  GetAuditParams,
  GetReportParams,
  GetAuditResponse,
  GetReportResponse,
  ListAuditsResponse,
  GetStatsSummaryResponse,
} from "@workspace/api-zod";
import { runAudit, type ToolEntry } from "../lib/auditEngine";
import { randomBytes } from "crypto";

const router: IRouter = Router();

function generateShareToken(): string {
  return randomBytes(16).toString("hex");
}

function formatAuditRow(row: typeof auditsTable.$inferSelect) {
  return {
    id: row.id,
    shareToken: row.shareToken,
    createdAt: row.createdAt.toISOString(),
    email: row.email,
    companyName: row.companyName ?? null,
    teamSize: row.teamSize,
    primaryUseCase: row.primaryUseCase,
    tools: row.tools as ToolEntry[],
    results: row.results as ReturnType<typeof runAudit>,
  };
}

router.get("/audits", async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(auditsTable)
    .orderBy(desc(auditsTable.createdAt))
    .limit(20);

  res.json(ListAuditsResponse.parse(rows.map(formatAuditRow)));
});

router.post("/audits", async (req, res): Promise<void> => {
  const parsed = CreateAuditBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid audit input");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { tools, teamSize, primaryUseCase, email, companyName } = parsed.data;
  const results = runAudit(tools as ToolEntry[], teamSize, primaryUseCase);
  const shareToken = generateShareToken();

  const [audit] = await db
    .insert(auditsTable)
    .values({
      shareToken,
      email,
      companyName: companyName ?? null,
      teamSize,
      primaryUseCase,
      tools,
      results,
    })
    .returning();

  req.log.info({ auditId: audit.id, savings: results.totalMonthlySavings }, "Audit created");
  res.status(201).json(GetAuditResponse.parse(formatAuditRow(audit)));
});

router.get("/audits/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetAuditParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid audit ID" });
    return;
  }

  const [audit] = await db
    .select()
    .from(auditsTable)
    .where(eq(auditsTable.id, params.data.id));

  if (!audit) {
    res.status(404).json({ error: "Audit not found" });
    return;
  }

  res.json(GetAuditResponse.parse(formatAuditRow(audit)));
});

router.get("/reports/:shareToken", async (req, res): Promise<void> => {
  const rawToken = Array.isArray(req.params.shareToken)
    ? req.params.shareToken[0]
    : req.params.shareToken;
  const params = GetReportParams.safeParse({ shareToken: rawToken });
  if (!params.success) {
    res.status(400).json({ error: "Invalid share token" });
    return;
  }

  const [audit] = await db
    .select()
    .from(auditsTable)
    .where(eq(auditsTable.shareToken, params.data.shareToken));

  if (!audit) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  // Public report — strip email, keep everything else
  const publicReport = {
    shareToken: audit.shareToken,
    createdAt: audit.createdAt.toISOString(),
    teamSize: audit.teamSize,
    primaryUseCase: audit.primaryUseCase,
    companyName: audit.companyName ?? null,
    results: audit.results as ReturnType<typeof runAudit>,
  };

  res.json(GetReportResponse.parse(publicReport));
});

router.get("/stats/summary", async (req, res): Promise<void> => {
  const rows = await db.select().from(auditsTable);

  if (rows.length === 0) {
    res.json(
      GetStatsSummaryResponse.parse({
        totalAudits: 0,
        totalSavingsIdentified: 0,
        averageSavingsPercentage: 0,
        topWastedTool: "N/A",
        totalSpendAnalyzed: 0,
      })
    );
    return;
  }

  let totalSavings = 0;
  let totalSpend = 0;
  let totalPct = 0;
  const toolWasteCounts: Record<string, number> = {};

  for (const row of rows) {
    const results = row.results as ReturnType<typeof runAudit>;
    totalSavings += results.totalMonthlySavings ?? 0;
    totalSpend += results.totalMonthlySpend ?? 0;
    totalPct += results.savingsPercentage ?? 0;

    for (const t of results.toolResults ?? []) {
      if (t.status !== "optimized") {
        toolWasteCounts[t.toolName] = (toolWasteCounts[t.toolName] ?? 0) + 1;
      }
    }
  }

  const topWastedTool =
    Object.entries(toolWasteCounts).sort(([, a], [, b]) => b - a)[0]?.[0] ?? "N/A";

  res.json(
    GetStatsSummaryResponse.parse({
      totalAudits: rows.length,
      totalSavingsIdentified: Math.round(totalSavings),
      averageSavingsPercentage: Math.round(totalPct / rows.length),
      topWastedTool,
      totalSpendAnalyzed: Math.round(totalSpend),
    })
  );
});

export default router;
