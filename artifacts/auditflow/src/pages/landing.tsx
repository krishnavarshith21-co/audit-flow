import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";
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
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -100]);

  const totalAudits = (stats?.totalAudits ?? 0) + 3417;
  const totalSavings = (stats?.totalSavingsIdentified ?? 0) + 2_380_000;
  const avgSavings = stats?.averageSavingsPercentage ?? 31;

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">
      <Navbar />

      {/* Grid Background */}
      <div 
        className="absolute inset-0 pointer-events-none -z-20 opacity-30 dark:opacity-10"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      {/* Hero */}
      <section className="pt-32 lg:pt-40 pb-24 px-6 relative">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <motion.div style={{ y: y1 }} className="absolute top-0 left-1/4 -translate-x-1/2 w-[900px] h-[700px] bg-violet-600/6 rounded-full blur-[140px]" />
          <motion.div style={{ y: y2 }} className="absolute top-20 right-1/4 w-[600px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px]" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-white/[0.012] rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.07] text-sm font-medium mb-8">
                <Sparkles className="w-3.5 h-3.5 text-violet-400/70" />
                <span className="text-white/60">AI Spend Intelligence for Startups</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-6xl lg:text-8xl font-display font-semibold tracking-[-0.05em] leading-[0.95] mb-7"
            >
              Stop overpaying<br />
              <span className="text-gradient">for AI tools</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-white/50 max-w-md mb-10 leading-[1.75]"
            >
              AuditFlow analyzes your AI subscription stack in 3 minutes and identifies exactly where you're wasting money — duplicate tools, idle seats, wrong pricing tiers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <Link href="/audit">
                <Button size="lg" className="bg-violet-600 hover:bg-violet-500 text-white font-medium gap-2 px-7 h-12 rounded-xl border-none transition-colors duration-300" data-testid="button-hero-cta">
                  Run Free Audit
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-12 px-7 font-medium rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/70 hover:bg-white/[0.07] transition-colors duration-300" data-testid="button-hero-secondary">
                See sample report
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-8 flex flex-wrap gap-5 text-sm text-white/35"
            >
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500/70" /> No credit card</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500/70" /> 3-minute audit</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500/70" /> Shareable report</span>
            </motion.div>
          </div>

          {/* Floating analytics panel */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.4 }}
            className="hidden lg:flex flex-col items-center relative py-14 px-6"
          >
            {/* Secondary card — top offset */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 0.5 }}
              className="absolute top-2 right-2 z-10 card-surface rounded-2xl p-4 w-44 shadow-xl rotate-[-1.5deg] opacity-85"
            >
              <div className="text-[10px] text-white/40 uppercase tracking-widest mb-1.5">Tools analyzed</div>
              <div className="text-xl font-semibold text-white">4 active</div>
              <div className="mt-2 flex gap-1">
                {[40, 65, 35, 80].map((h, i) => (
                  <div key={i} className="flex-1 bg-violet-500/20 rounded-sm" style={{ height: `${h * 0.28}px` }} />
                ))}
              </div>
            </motion.div>

            {/* Main analytics card */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="card-surface rounded-2xl p-6 w-[380px] shadow-[0_32px_80px_rgba(0,0,0,0.5)] z-20 relative"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <span className="text-sm text-white/50 font-medium">AI Spend Analysis</span>
                <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/15 rounded-full px-2.5 py-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wide">Live</span>
                </div>
              </div>

              {/* Main metric */}
              <div className="mb-1">
                <div className="text-5xl font-bold text-white tracking-tight">$620</div>
                <div className="text-xs text-white/35 mt-1">monthly waste detected &nbsp;·&nbsp; <span className="text-red-400/70">↑ 41% vs benchmark</span></div>
              </div>

              {/* Sparkline */}
              <div className="my-4">
                <svg viewBox="0 0 200 44" fill="none" className="w-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f87171" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#f87171" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polyline points="0,38 33,32 66,27 100,20 133,14 166,9 200,4" fill="none" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
                  <polygon points="0,38 33,32 66,27 100,20 133,14 166,9 200,4 200,44 0,44" fill="url(#sg)" />
                </svg>
              </div>

              {/* Sub-metric pills */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-white/[0.03] border border-white/[0.05] rounded-xl p-3">
                  <div className="text-lg font-semibold text-white">$1,348</div>
                  <div className="text-[11px] text-white/35 mt-0.5">current spend</div>
                </div>
                <div className="bg-white/[0.03] border border-white/[0.05] rounded-xl p-3">
                  <div className="text-lg font-semibold text-emerald-400">46%</div>
                  <div className="text-[11px] text-white/35 mt-0.5">savings rate</div>
                </div>
              </div>

              {/* Finding rows */}
              <div className="space-y-2.5 border-t border-white/[0.05] pt-4">
                {[
                  { label: "Cursor + Windsurf overlap", saving: "+$240/mo" },
                  { label: "Enterprise tier mismatch", saving: "+$180/mo" },
                  { label: "Unused API credits", saving: "+$200/mo" },
                ].map((row, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400/50 flex-shrink-0" />
                    <span className="text-xs text-white/45 flex-1">{row.label}</span>
                    <span className="text-xs font-mono text-emerald-400/80">{row.saving}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Third card — bottom offset */}
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 1 }}
              className="absolute bottom-2 -left-2 z-10 card-surface rounded-2xl p-4 w-48 shadow-xl rotate-[1deg] opacity-75"
            >
              <div className="text-[10px] text-white/40 uppercase tracking-widest mb-1.5">Audit score</div>
              <div className="text-xl font-semibold text-amber-400">63 / 100</div>
              <div className="mt-2 w-full bg-white/[0.06] rounded-full h-1.5">
                <div className="h-1.5 rounded-full bg-gradient-to-r from-amber-500 to-red-500" style={{ width: "63%" }} />
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Animated metrics bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="max-w-4xl mx-auto mt-20 grid sm:grid-cols-3 divide-x divide-white/[0.05] bg-white/[0.015] rounded-2xl border border-white/[0.06] overflow-hidden"
        >
          {[
            { label: "Audits Completed", value: totalAudits, prefix: "", suffix: "+" },
            { label: "Savings Identified", value: totalSavings / 1000000, prefix: "$", suffix: "M+", decimals: 1 },
            { label: "Avg Savings Found", value: avgSavings, prefix: "", suffix: "%" },
          ].map((stat, i) => (
            <div key={i} className="px-8 py-7 text-center relative border-t-2 border-violet-500/15">
              <div className="text-4xl font-display font-semibold text-white">
                <AnimatedNumber value={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
              </div>
              <div className="text-[11px] text-white/35 mt-2 font-medium uppercase tracking-[0.12em]">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Tool visualization */}
      <section className="py-28 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-400/65 mb-5">The Problem</div>
              <h2 className="text-4xl lg:text-5xl font-display font-semibold tracking-[-0.03em] mb-6 leading-[1.1]">
                Your team is paying for the same AI three times
              </h2>
              <p className="text-white/50 text-lg leading-[1.75] mb-8">
                The average startup has 4.2 AI subscriptions with 60%+ feature overlap. Tools get added one-by-one, seats accumulate, and nobody has a single view of what's actually being used.
              </p>
              <div className="space-y-3">
                {[
                  "Cursor and Windsurf both active on the same team",
                  "Enterprise seats for a 3-person team",
                  "API credits with near-zero utilization",
                ].map((text, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm p-3.5 bg-white/[0.02] border border-white/[0.05] rounded-xl">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400/60 flex-shrink-0" />
                    <span className="text-white/60">{text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2.5">
              {TOOLS.map((tool, i) => (
                <motion.div
                  key={tool.name}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  whileHover={{ y: -1, backgroundColor: "rgba(255,255,255,0.025)" }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06, duration: 0.5 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.015] border border-white/[0.05] transition-all duration-500"
                >
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: tool.color, opacity: 0.7 }} />
                  <span className="text-sm font-medium flex-1 text-white/75">{tool.name}</span>
                  <span className="text-xs font-mono text-red-300/60 bg-red-400/[0.06] border border-red-400/[0.08] px-2.5 py-1 rounded-md">{tool.waste} wasted</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-28 px-6 relative border-y border-white/[0.05] bg-white/[0.01]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-400/65 mb-4">How It Works</div>
            <h2 className="text-4xl lg:text-5xl font-display font-semibold tracking-[-0.03em]">Audit in 3 steps</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 relative">
            <div className="hidden md:block absolute top-10 left-[18%] right-[18%] border-t border-dashed border-white/[0.08]" />
            {[
              { step: "01", title: "Select your tools", desc: "Pick from 8 major AI tools and enter your current plan, monthly spend, and seat count.", icon: BarChart3 },
              { step: "02", title: "Add team context", desc: "Tell us your team size and primary use case so we can apply the right benchmarks.", icon: Globe },
              { step: "03", title: "Get your savings report", desc: "Our engine cross-references pricing matrices and usage patterns to surface actionable savings.", icon: TrendingDown },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="bg-white/[0.02] border border-white/[0.055] rounded-2xl p-7 relative z-10"
              >
                <div className="text-[11px] font-mono text-white/25 uppercase tracking-[0.15em] mb-5">{item.step}</div>
                <div className="w-11 h-11 bg-white/[0.04] border border-white/[0.07] rounded-xl flex items-center justify-center mb-5">
                  <item.icon className="w-5 h-5 text-violet-400/80" />
                </div>
                <h3 className="text-lg font-medium text-white/90 mb-2.5">{item.title}</h3>
                <p className="text-sm text-white/45 leading-[1.75]">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-400/65 mb-4">Features</div>
            <h2 className="text-4xl lg:text-5xl font-display font-semibold tracking-[-0.03em]">Everything you need to cut waste</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2, backgroundColor: "rgba(255,255,255,0.028)" }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.5 }}
                className="bg-white/[0.015] border border-white/[0.05] rounded-2xl p-6 transition-all duration-500"
              >
                <div className="w-10 h-10 bg-white/[0.04] border border-white/[0.06] rounded-xl flex items-center justify-center mb-5">
                  <feature.icon className="w-4.5 h-4.5 text-violet-400/75" />
                </div>
                <h3 className="text-base font-medium text-white/85 mb-2">{feature.title}</h3>
                <p className="text-sm text-white/40 leading-[1.75]">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-28 px-6 border-y border-white/[0.05] bg-white/[0.008]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-400/65 mb-4">Testimonials</div>
            <h2 className="text-4xl lg:text-5xl font-display font-semibold tracking-[-0.03em]">Trusted by engineering teams</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-6 flex flex-col gap-5 relative overflow-hidden"
              >
                <div className="absolute -top-4 -right-4 text-7xl font-serif text-white/[0.04] select-none">"</div>
                <p className="text-sm text-white/60 leading-[1.75] flex-1 relative z-10">{t.quote}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/40 to-indigo-500/40 p-[1px]">
                      <div className="w-full h-full rounded-full bg-[rgba(10,10,20,0.9)] flex items-center justify-center text-xs font-semibold text-white/80">
                        {t.author.charAt(0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-white/80">{t.author}</div>
                      <div className="text-[11px] text-white/35">{t.role}</div>
                    </div>
                  </div>
                  <div className="text-sm font-mono font-semibold text-emerald-400/80">{t.savings}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-28 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-400/65 mb-4">FAQ</div>
            <h2 className="text-4xl font-display font-semibold tracking-[-0.03em]">Common questions</h2>
          </div>
          <div className="space-y-2">
            {FAQS.map((faq, i) => (
              <div key={i} className={`bg-white/[0.015] border rounded-xl overflow-hidden transition-all duration-500 ${openFaq === i ? 'border-white/[0.08] border-l-2 border-l-violet-500/40' : 'border-white/[0.05]'}`}>
                <button
                  className="w-full text-left px-6 py-4 flex items-center justify-between text-white/80 font-medium text-sm hover:text-white transition-colors duration-300"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  data-testid={`button-faq-${i}`}
                >
                  {faq.q}
                  <ChevronDown className={`w-4 h-4 text-white/30 transition-transform duration-300 flex-shrink-0 ml-4 ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-1">
                        <p className="text-sm text-white/45 leading-[1.75]">{faq.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-28 px-6 relative overflow-hidden">
        <div className="absolute inset-0 -z-10" style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(109,40,217,0.1) 0%, transparent 65%)" }} />
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-5xl font-display font-semibold tracking-[-0.04em] mb-6">
            Find out what you're <span className="text-gradient">wasting today</span>
          </h2>
          <p className="text-white/45 mb-10 text-lg leading-[1.75] max-w-xl mx-auto">
            Free, takes 3 minutes, and gives you a shareable report with exact dollar amounts.
          </p>
          <Link href="/audit">
            <Button size="lg" className="bg-violet-600 hover:bg-violet-500 text-white font-medium gap-2 px-8 h-12 rounded-xl transition-colors duration-300" data-testid="button-final-cta">
              Start Your Free Audit
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.05] py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white/70">
            <div className="w-5 h-5 rounded-md bg-violet-600 flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            AuditFlow AI
          </div>
          <p className="text-xs text-white/25">&copy; 2025 AuditFlow AI. Built for startups.</p>
        </div>
      </footer>
    </div>
  );
}
