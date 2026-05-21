import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Loader2, Minus, Plus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/Navbar";
import { useCreateAudit } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const TOOLS = [
  { id: "cursor", name: "Cursor", description: "AI code editor", plans: ["free", "hobby", "business", "enterprise"] },
  { id: "github_copilot", name: "GitHub Copilot", description: "AI coding assistant", plans: ["individual", "business", "enterprise"] },
  { id: "claude", name: "Claude", description: "Anthropic's AI assistant", plans: ["free", "pro", "team", "enterprise"] },
  { id: "chatgpt", name: "ChatGPT", description: "OpenAI's AI assistant", plans: ["free", "plus", "team", "enterprise"] },
  { id: "anthropic_api", name: "Anthropic API", description: "Claude API access", plans: ["pay_as_you_go"] },
  { id: "openai_api", name: "OpenAI API", description: "GPT API access", plans: ["pay_as_you_go"] },
  { id: "gemini", name: "Gemini", description: "Google AI assistant", plans: ["free", "advanced", "business", "enterprise"] },
  { id: "windsurf", name: "Windsurf", description: "AI code editor by Codeium", plans: ["free", "pro", "teams", "enterprise"] },
];

const USE_CASES = [
  "Software development",
  "Product and design",
  "Content creation",
  "Data analysis",
  "Customer support",
  "Research",
  "Marketing",
  "Other",
];

interface ToolEntry {
  toolId: string;
  plan: string;
  monthlySpend: number;
  seats: number;
}

interface FormState {
  selectedTools: string[];
  toolEntries: Record<string, ToolEntry>;
  teamSize: number;
  primaryUseCase: string;
  email: string;
  companyName: string;
}

const STORAGE_KEY = "auditflow_form";

function loadState(): FormState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return {
    selectedTools: [],
    toolEntries: {},
    teamSize: 5,
    primaryUseCase: "",
    email: "",
    companyName: "",
  };
}

function saveState(state: FormState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const steps = ["Select tools", "Spend details", "Team info", "Analyzing..."];

export default function AuditPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(loadState);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createAudit = useCreateAudit();

  useEffect(() => {
    saveState(form);
  }, [form]);

  const toggleTool = (id: string) => {
    setForm((prev) => {
      const selected = prev.selectedTools.includes(id)
        ? prev.selectedTools.filter((t) => t !== id)
        : [...prev.selectedTools, id];

      const entries = { ...prev.toolEntries };
      if (!selected.includes(id)) delete entries[id];
      else if (!entries[id]) {
        const tool = TOOLS.find((t) => t.id === id)!;
        entries[id] = { toolId: id, plan: tool.plans[1] ?? tool.plans[0], monthlySpend: 0, seats: 1 };
      }

      return { ...prev, selectedTools: selected, toolEntries: entries };
    });
  };

  const updateEntry = (toolId: string, field: keyof Omit<ToolEntry, "toolId">, value: string | number) => {
    setForm((prev) => ({
      ...prev,
      toolEntries: {
        ...prev.toolEntries,
        [toolId]: { ...prev.toolEntries[toolId], [field]: value },
      },
    }));
  };

  const canProceed = () => {
    if (step === 0) return form.selectedTools.length > 0;
    if (step === 1) return form.selectedTools.every((id) => {
      const e = form.toolEntries[id];
      return e && e.monthlySpend >= 0 && e.seats >= 1;
    });
    if (step === 2) return form.teamSize >= 1 && form.primaryUseCase && form.email.includes("@");
    return false;
  };

  const handleSubmit = () => {
    setStep(3);
    const tools = form.selectedTools.map((id) => form.toolEntries[id]);
    createAudit.mutate(
      {
        data: {
          tools,
          teamSize: form.teamSize,
          primaryUseCase: form.primaryUseCase,
          email: form.email,
          companyName: form.companyName || null,
        },
      },
      {
        onSuccess: (audit) => {
          localStorage.removeItem(STORAGE_KEY);
          setLocation(`/results/${audit.id}`);
        },
        onError: () => {
          toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" });
          setStep(2);
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="pt-20 pb-16 px-6">
        <div className="max-w-2xl mx-auto">
          {/* Progress */}
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              {steps.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    i < step ? "bg-primary text-primary-foreground" :
                    i === step ? "bg-primary text-primary-foreground ring-4 ring-primary/20" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    {i < step ? <Check className="w-3 h-3" /> : i + 1}
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`h-px flex-1 w-12 sm:w-24 transition-colors ${i < step ? "bg-primary" : "bg-border"}`} />
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Step {step + 1} of {steps.length}: <span className="text-foreground">{steps[step]}</span>
            </p>
          </div>

          <AnimatePresence mode="wait">
            {/* Step 0: Tool Selection */}
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="text-3xl font-display font-bold mb-2">Which AI tools does your team use?</h1>
                <p className="text-muted-foreground mb-8">Select all that apply. You'll enter spend details in the next step.</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {TOOLS.map((tool) => {
                    const selected = form.selectedTools.includes(tool.id);
                    return (
                      <button
                        key={tool.id}
                        onClick={() => toggleTool(tool.id)}
                        className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                          selected
                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                            : "border-border hover:border-border/80 hover:bg-muted/30 bg-card"
                        }`}
                        data-testid={`button-tool-${tool.id}`}
                      >
                        <div className={`w-4 h-4 rounded flex-shrink-0 border transition-colors ${
                          selected ? "bg-primary border-primary" : "border-muted-foreground/40"
                        }`}>
                          {selected && <Check className="w-3 h-3 text-primary-foreground" />}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-sm">{tool.name}</div>
                          <div className="text-xs text-muted-foreground">{tool.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex justify-end">
                  <Button
                    onClick={() => setStep(1)}
                    disabled={!canProceed()}
                    className="gap-2"
                    data-testid="button-step-next"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 1: Spend Details */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="text-3xl font-display font-bold mb-2">Enter your spend details</h1>
                <p className="text-muted-foreground mb-8">Be as accurate as possible — our engine uses these numbers to compute exact savings.</p>
                <div className="space-y-6">
                  {form.selectedTools.map((toolId) => {
                    const tool = TOOLS.find((t) => t.id === toolId)!;
                    const entry = form.toolEntries[toolId];
                    return (
                      <div key={toolId} className="p-5 rounded-xl border border-border/50 bg-card space-y-4">
                        <h3 className="font-semibold">{tool.name}</h3>
                        <div className="grid sm:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Plan</Label>
                            <select
                              value={entry.plan}
                              onChange={(e) => updateEntry(toolId, "plan", e.target.value)}
                              className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                              data-testid={`select-plan-${toolId}`}
                            >
                              {tool.plans.map((p) => (
                                <option key={p} value={p}>{p.replace(/_/g, " ")}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Monthly Spend ($)</Label>
                            <Input
                              type="number"
                              min={0}
                              step={1}
                              value={entry.monthlySpend}
                              onChange={(e) => updateEntry(toolId, "monthlySpend", parseFloat(e.target.value) || 0)}
                              placeholder="0"
                              data-testid={`input-spend-${toolId}`}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Seats</Label>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateEntry(toolId, "seats", Math.max(1, entry.seats - 1))}
                                className="w-9 h-9 rounded-lg border border-input flex items-center justify-center hover:bg-muted transition-colors"
                                data-testid={`button-seats-minus-${toolId}`}
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center font-mono text-sm font-medium">{entry.seats}</span>
                              <button
                                onClick={() => updateEntry(toolId, "seats", entry.seats + 1)}
                                className="w-9 h-9 rounded-lg border border-input flex items-center justify-center hover:bg-muted transition-colors"
                                data-testid={`button-seats-plus-${toolId}`}
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-8 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(0)} className="gap-2" data-testid="button-step-back">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button onClick={() => setStep(2)} disabled={!canProceed()} className="gap-2" data-testid="button-step-next-1">
                    Continue <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Team Info */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="text-3xl font-display font-bold mb-2">Tell us about your team</h1>
                <p className="text-muted-foreground mb-8">We use team context to benchmark your spend against similar organizations.</p>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label>Team size</Label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min={1}
                        max={200}
                        value={form.teamSize}
                        onChange={(e) => setForm((p) => ({ ...p, teamSize: parseInt(e.target.value) }))}
                        className="flex-1 accent-primary"
                        data-testid="input-team-size"
                      />
                      <span className="font-mono font-bold w-14 text-right">{form.teamSize} {form.teamSize === 1 ? "person" : "people"}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Primary use case</Label>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {USE_CASES.map((uc) => (
                        <button
                          key={uc}
                          onClick={() => setForm((p) => ({ ...p, primaryUseCase: uc }))}
                          className={`px-4 py-2.5 rounded-lg border text-sm text-left transition-all ${
                            form.primaryUseCase === uc
                              ? "border-primary bg-primary/5 text-primary font-medium"
                              : "border-border hover:border-border/80 bg-card text-foreground"
                          }`}
                          data-testid={`button-usecase-${uc.replace(/\s+/g, "-").toLowerCase()}`}
                        >
                          {uc}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Work email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        data-testid="input-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Company name <span className="text-muted-foreground text-xs">(optional)</span></Label>
                      <Input
                        id="company"
                        placeholder="Acme Corp"
                        value={form.companyName}
                        onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))}
                        data-testid="input-company"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-8 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)} className="gap-2" data-testid="button-step-back-2">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!canProceed()}
                    className="gap-2 bg-primary hover:bg-primary/90"
                    data-testid="button-run-audit"
                  >
                    Run Audit <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Processing */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-16"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  >
                    <Loader2 className="w-8 h-8 text-primary" />
                  </motion.div>
                </div>
                <h2 className="text-2xl font-display font-bold mb-3">Analyzing your AI spend</h2>
                <p className="text-muted-foreground max-w-sm mx-auto text-sm">
                  Running pricing matrix analysis, overlap detection, and seat utilization checks...
                </p>
                <div className="mt-8 space-y-2 text-left max-w-xs mx-auto">
                  {[
                    "Checking pricing benchmarks",
                    "Detecting subscription overlaps",
                    "Analyzing seat utilization",
                    "Computing savings opportunities",
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.4 }}
                      className="flex items-center gap-3 text-sm text-muted-foreground"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {item}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
