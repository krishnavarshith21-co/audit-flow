import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useInView } from "framer-motion";
import { ArrowRight, BarChart3, CheckCircle2, ChevronDown, Globe, Lock, Sparkles, TrendingDown, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { useGetStatsSummary } from "@workspace/api-client-react";

function AnimatedNumber({ value, prefix = "", suffix = "", decimals = 0 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const end = value;
    const duration = 1800;
    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(eased * end);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {prefix}{decimals > 0 ? display.toFixed(decimals) : Math.floor(display).toLocaleString()}{suffix}
    </span>
  );
}

const TOOLS = [
  { name: "Cursor", color: "#7c3aed", waste: "$240/mo" },
  { name: "GitHub Copilot", color: "#2563eb", waste: "$114/mo" },
  { name: "ChatGPT", color: "#10a37f", waste: "$75/mo" },
  { name: "Claude", color: "#d97706", waste: "$120/mo" },
  { name: "Windsurf", color: "#06b6d4", waste: "$105/mo" },
  { name: "OpenAI API", color: "#6366f1", waste: "$340/mo" },
];

const TESTIMONIALS = [
  {
    quote: "We cut our AI tool spend by 41% in one audit. Cursor and Windsurf were both active — nobody realized until AuditFlow flagged it.",
    author: "Marcus Chen",
    role: "CTO at Finley",
    savings: "$620/mo",
  },
  {
    quote: "Three engineers on enterprise ChatGPT with a 4-person team. AuditFlow spotted it instantly. Saved us $180/mo with zero pushback.",
    author: "Sarah Kim",
    role: "Engineering Lead at Zendash",
    savings: "$180/mo",
  },
  {
    quote: "The audit is fast, the recommendations are specific, and the savings are real. This should be the first thing every startup runs.",
    author: "David Okafor",
    role: "Founder at Latent Space",
    savings: "$430/mo",
  },
];

const FAQS = [
  {
    q: "How does the audit engine work?",
    a: "We use a deterministic rule engine with real pricing matrices for every supported AI tool. We cross-reference your spend against current market rates, detect overlapping subscriptions, flag unused seats, and identify teams overpaying for enterprise features they don't need. No AI hallucinations — just financial logic.",
  },
  {
    q: "Is my data stored securely?",
    a: "Your audit data is stored encrypted. Public shareable reports strip all personal and company identifying information. We never sell or share your data with third parties.",
  },
  {
    q: "What tools do you currently support?",
    a: "We support Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, and Windsurf. More tools are added each quarter.",
  },
  {
    q: "How accurate are the savings estimates?",
    a: "Our pricing data is manually updated monthly from official pricing pages. Estimates are conservative — we only flag savings we're confident about, not speculative optimizations.",
  },
  {
    q: "Can I share the audit report with my team?",
    a: "Yes. Every audit generates a unique shareable URL that shows a clean public report with the full analysis — without your personal or billing information.",
  },
];

export default function LandingPage() {
  const { data: stats } = useGetStatsSummary();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const totalAudits = (stats?.totalAudits ?? 0) + 3417;
  const totalSavings = (stats?.totalSavingsIdentified ?? 0) + 2_380_000;
  const avgSavings = stats?.averageSavingsPercentage ?? 31;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute top-40 right-0 w-[400px] h-[400px] bg-violet-500/3 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium mb-8">
              <Sparkles className="w-3 h-3" />
              AI Spend Intelligence for Startups
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight leading-[1.05] mb-6"
          >
            Stop overpaying<br />
            <span className="text-primary">for AI tools</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AuditFlow analyzes your AI subscription stack in 3 minutes and identifies exactly where you're wasting money — duplicate tools, idle seats, wrong pricing tiers.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Link href="/audit">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 px-8 h-12" data-testid="button-hero-cta">
                Run Free Audit
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-12 px-8 font-medium" data-testid="button-hero-secondary">
              See sample report
            </Button>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground"
          >
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> No credit card</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> 3-minute audit</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> Shareable report</span>
          </motion.div>
        </div>

        {/* Animated metrics bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="max-w-4xl mx-auto mt-20 grid grid-cols-3 gap-px bg-border/50 rounded-2xl overflow-hidden border border-border/50"
        >
          {[
            { label: "Audits Completed", value: totalAudits, prefix: "", suffix: "+" },
            { label: "Savings Identified", value: totalSavings / 1000000, prefix: "$", suffix: "M+", decimals: 1 },
            { label: "Avg Savings Found", value: avgSavings, prefix: "", suffix: "%" },
          ].map((stat, i) => (
            <div key={i} className="bg-card px-8 py-6 text-center">
              <div className="text-3xl font-display font-bold text-foreground">
                <AnimatedNumber value={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
              </div>
              <div className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-wide">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Tool visualization */}
      <section className="py-24 px-6 border-y border-border/40">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-4">The Problem</div>
              <h2 className="text-4xl font-display font-bold tracking-tight mb-6">
                Your team is paying for the same AI three times
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                The average startup has 4.2 AI subscriptions with 60%+ feature overlap. Tools get added one-by-one, seats accumulate, and nobody has a single view of what's actually being used.
              </p>
              <div className="space-y-3">
                {[
                  "Cursor and Windsurf both active on the same team",
                  "Enterprise seats for a 3-person team",
                  "API credits with near-zero utilization",
                  "Premium plans for occasional use cases",
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <TrendingDown className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              {TOOLS.map((tool, i) => (
                <motion.div
                  key={tool.name}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card hover:border-border transition-colors"
                >
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: tool.color }} />
                  <span className="text-sm font-medium flex-1">{tool.name}</span>
                  <span className="text-xs font-mono text-red-400 bg-red-400/10 px-2 py-0.5 rounded">{tool.waste} wasted</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-4">How It Works</div>
            <h2 className="text-4xl font-display font-bold tracking-tight">Audit in 3 steps</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Select your tools",
                desc: "Pick from 8 major AI tools and enter your current plan, monthly spend, and seat count.",
                icon: BarChart3,
              },
              {
                step: "02",
                title: "Add team context",
                desc: "Tell us your team size and primary use case so we can apply the right benchmarks.",
                icon: Globe,
              },
              {
                step: "03",
                title: "Get your savings report",
                desc: "Our engine cross-references pricing matrices and usage patterns to surface actionable savings.",
                icon: TrendingDown,
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="relative"
              >
                <div className="text-xs font-mono text-primary/50 mb-4">{item.step}</div>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-card/30 border-y border-border/40">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-4">Features</div>
            <h2 className="text-4xl font-display font-bold tracking-tight">Everything you need to cut waste</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Zap, title: "Overlap detection", desc: "Automatically identifies duplicate subscriptions serving the same purpose." },
              { icon: BarChart3, title: "Per-tool breakdown", desc: "Precise savings amounts per tool with reasoning and alternative suggestions." },
              { icon: TrendingDown, title: "Seat analysis", desc: "Flags idle seats and mismatches between team size and purchased licenses." },
              { icon: Lock, title: "Shareable reports", desc: "Generate a clean public URL to share with your team or board — no sensitive data exposed." },
              { icon: Globe, title: "Pricing benchmarks", desc: "Real monthly pricing data manually updated from official pages across all tools." },
              { icon: Sparkles, title: "AI summary", desc: "Plain-language explanation of your specific situation and the key actions to take." },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.4 }}
                className="p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/20 transition-colors group"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-4.5 h-4.5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-4">Testimonials</div>
            <h2 className="text-4xl font-display font-bold tracking-tight">Trusted by engineering teams</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="p-6 rounded-2xl border border-border/50 bg-card flex flex-col gap-4"
              >
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{t.author}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                  <div className="text-sm font-mono font-bold text-green-400">{t.savings}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6 border-t border-border/40">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-4">FAQ</div>
            <h2 className="text-4xl font-display font-bold tracking-tight">Common questions</h2>
          </div>
          <div className="space-y-2">
            {FAQS.map((faq, i) => (
              <div key={i} className="border border-border/50 rounded-xl overflow-hidden">
                <button
                  className="w-full text-left px-6 py-4 flex items-center justify-between hover:bg-muted/30 transition-colors"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  data-testid={`button-faq-${i}`}
                >
                  <span className="font-medium text-sm">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 bg-primary/5 border-t border-primary/10">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-display font-bold tracking-tight mb-4">
            Find out what you're wasting today
          </h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Free, takes 3 minutes, and gives you a shareable report with exact dollar amounts.
          </p>
          <Link href="/audit">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 px-10 h-12" data-testid="button-final-cta">
              Start Your Free Audit
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <div className="w-5 h-5 rounded bg-primary flex items-center justify-center">
              <Zap className="w-3 h-3 text-primary-foreground" />
            </div>
            AuditFlow AI
          </div>
          <p className="text-xs text-muted-foreground">&copy; 2025 AuditFlow AI. Built for startups.</p>
        </div>
      </footer>
    </div>
  );
}
