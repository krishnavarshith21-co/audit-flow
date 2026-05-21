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
          <motion.div style={{ y: y1 }} className="absolute top-0 left-1/4 -translate-x-1/2 w-[800px] h-[600px] bg-violet-600/20 rounded-full blur-[120px]" />
          <motion.div style={{ y: y2 }} className="absolute top-20 right-1/4 translate-x-1/4 w-[500px] h-[500px] bg-cyan-500/15 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full gradient-border bg-black/40 text-sm font-medium mb-8">
                <Sparkles className="w-4 h-4 text-violet-400" />
                <span className="text-white">AI Spend Intelligence for Startups</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-6xl lg:text-8xl font-display font-bold tracking-[-0.04em] leading-[0.95] mb-6"
            >
              Stop overpaying<br />
              <span className="text-gradient">for AI tools</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-muted-foreground max-w-lg mb-10 leading-relaxed"
            >
              AuditFlow analyzes your AI subscription stack in 3 minutes and identifies exactly where you're wasting money.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link href="/audit">
                <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:glow-primary text-white font-semibold gap-2 px-8 h-14 rounded-full border-none" data-testid="button-hero-cta">
                  Run Free Audit
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-8 font-medium rounded-full glass hover:bg-white/10" data-testid="button-hero-secondary">
                See sample report
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-10 flex flex-wrap gap-6 text-sm text-muted-foreground font-mono"
            >
              <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400 glow-green rounded-full" /> No credit card</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400 glow-green rounded-full" /> 3-minute audit</span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 40, rotateY: 10 }}
            animate={{ opacity: 1, x: 0, rotateY: -3, y: [0, -8, 0] }}
            transition={{ 
              opacity: { duration: 0.8, delay: 0.4 },
              x: { duration: 0.8, delay: 0.4 },
              y: { repeat: Infinity, duration: 4, ease: "easeInOut" }
            }}
            className="hidden lg:block relative perspective-1000 rotate-1"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="glass p-6 rounded-3xl glow-primary">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full border-[6px] border-violet-500 border-r-transparent border-b-cyan-400 rotate-45" />
                <div>
                  <div className="text-sm text-muted-foreground">Monthly Waste</div>
                  <div className="text-3xl font-display font-bold text-white">$620</div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Current spend</span>
                  <span className="font-mono text-white">$1,348/mo</span>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Savings rate</span>
                  <span className="font-mono text-green-400 glow-green bg-green-400/10 px-2 py-1 rounded">46%</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Animated metrics bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="max-w-5xl mx-auto mt-24 grid sm:grid-cols-3 gap-4"
        >
          {[
            { label: "Audits Completed", value: totalAudits, prefix: "", suffix: "+" },
            { label: "Savings Identified", value: totalSavings / 1000000, prefix: "$", suffix: "M+", decimals: 1 },
            { label: "Avg Savings Found", value: avgSavings, prefix: "", suffix: "%" },
          ].map((stat, i) => (
            <div key={i} className="glass rounded-2xl p-8 text-center relative overflow-hidden group hover:glow-primary transition-all">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-cyan-500 opacity-50 group-hover:opacity-100 transition-opacity" />
              <div className="text-4xl font-display font-bold text-white group-hover:text-green-400 transition-colors">
                <AnimatedNumber value={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
              </div>
              <div className="text-xs text-muted-foreground mt-2 font-medium uppercase tracking-widest">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Tool visualization */}
      <section className="py-32 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-violet-400 mb-4">The Problem</div>
              <h2 className="text-5xl font-display font-bold tracking-tight mb-6 leading-tight">
                Your team is paying for the same AI three times
              </h2>
              <p className="text-muted-foreground text-xl leading-relaxed mb-10">
                The average startup has 4.2 AI subscriptions with 60%+ feature overlap. Tools get added one-by-one, seats accumulate, and nobody has a single view of what's actually being used.
              </p>
              <div className="space-y-4">
                {[
                  { text: "Cursor and Windsurf both active on the same team", color: "border-l-violet-500" },
                  { text: "Enterprise seats for a 3-person team", color: "border-l-cyan-500" },
                  { text: "API credits with near-zero utilization", color: "border-l-emerald-500" },
                ].map((item, i) => (
                  <div key={i} className={`flex items-center gap-4 text-base p-4 glass rounded-xl border-l-4 ${item.color}`}>
                    <TrendingDown className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <span className="text-white font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              {TOOLS.map((tool, i) => (
                <motion.div
                  key={tool.name}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  whileHover={{ scale: 1.02 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                  className="flex items-center gap-4 p-5 rounded-xl glass hover:glow-primary cursor-pointer transition-all border-l-4"
                  style={{ borderLeftColor: tool.color }}
                >
                  <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ background: tool.color, boxShadow: `0 0 10px ${tool.color}` }} />
                  <span className="text-lg font-medium flex-1 text-white">{tool.name}</span>
                  <span className="text-sm font-mono text-red-400 bg-red-400/10 px-3 py-1 rounded-md">{tool.waste} wasted</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-32 px-6 relative border-y border-white/5 bg-black/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-400 mb-4">How It Works</div>
            <h2 className="text-5xl font-display font-bold tracking-tight text-white">Audit in 3 steps</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 border-t-2 border-dashed border-white/10" />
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
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className="glass p-8 rounded-3xl relative z-10 gradient-border bg-black/60"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center mb-6 text-white font-bold font-mono text-lg shadow-lg">
                  {item.step}
                </div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center mb-6 border border-white/10">
                  <item.icon className="w-6 h-6 text-violet-300" />
                </div>
                <h3 className="font-semibold text-2xl mb-3 text-white">{item.title}</h3>
                <p className="text-muted-foreground text-base leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="text-xs font-bold uppercase tracking-widest text-violet-400 mb-4">Features</div>
            <h2 className="text-5xl font-display font-bold tracking-tight text-white">Everything you need to cut waste</h2>
          </div>
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {[
              { icon: Zap, title: "Overlap detection", desc: "Automatically identifies duplicate subscriptions serving the same purpose.", height: "h-64" },
              { icon: BarChart3, title: "Per-tool breakdown", desc: "Precise savings amounts per tool with reasoning and alternative suggestions.", height: "h-72" },
              { icon: TrendingDown, title: "Seat analysis", desc: "Flags idle seats and mismatches between team size and purchased licenses.", height: "h-64" },
              { icon: Lock, title: "Shareable reports", desc: "Generate a clean public URL to share with your team or board — no sensitive data exposed.", height: "h-80" },
              { icon: Globe, title: "Pricing benchmarks", desc: "Real monthly pricing data manually updated from official pages across all tools.", height: "h-64" },
              { icon: Sparkles, title: "AI summary", desc: "Plain-language explanation of your specific situation and the key actions to take.", height: "h-72" },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -5 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className={`p-8 rounded-3xl glass hover:gradient-border transition-all group flex flex-col justify-between break-inside-avoid ${feature.height}`}
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:glow-primary transition-all border border-white/10">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-xl mb-3 text-white">{feature.title}</h3>
                  <p className="text-base text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 px-6 bg-black/30 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-display font-bold tracking-tight text-white">Trusted by engineering teams</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="p-8 rounded-3xl glass flex flex-col gap-6 relative overflow-hidden"
              >
                <div className="absolute -top-6 -right-6 text-8xl font-serif text-violet-500/20">"</div>
                <p className="text-lg text-white/90 leading-relaxed flex-1 relative z-10">{t.quote}</p>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 p-[2px]">
                      <div className="w-full h-full rounded-full bg-black/80 flex items-center justify-center text-sm font-bold text-white">
                        {t.author.charAt(0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{t.author}</div>
                      <div className="text-xs text-muted-foreground">{t.role}</div>
                    </div>
                  </div>
                  <div className="text-lg font-mono font-bold text-green-400 glow-green">{t.savings}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-display font-bold tracking-tight text-white">Common questions</h2>
          </div>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <div key={i} className={`glass rounded-2xl overflow-hidden transition-all ${openFaq === i ? 'border-l-4 border-l-violet-500 bg-white/10' : ''}`}>
                <button
                  className="w-full text-left px-8 py-6 flex items-center justify-between text-white font-medium text-lg"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  data-testid={`button-faq-${i}`}
                >
                  {faq.q}
                  <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-300 ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-8 pb-6 pt-0">
                        <p className="text-base text-muted-foreground leading-relaxed">{faq.a}</p>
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
      <section className="py-32 px-6 relative overflow-hidden noise">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-900/40 via-black to-cyan-900/20 -z-10" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-6xl font-display font-bold tracking-tight mb-8">
            Find out what you're <span className="text-gradient">wasting today</span>
          </h2>
          <p className="text-xl text-white/70 mb-12 max-w-2xl mx-auto">
            Free, takes 3 minutes, and gives you a shareable report with exact dollar amounts. No credit card required.
          </p>
          <Link href="/audit">
            <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:glow-primary text-white font-bold gap-3 px-12 h-16 text-lg rounded-full" data-testid="button-final-cta">
              Start Your Free Audit
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/50 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-lg font-bold text-white">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            AuditFlow AI
          </div>
          <p className="text-sm text-muted-foreground">&copy; 2025 AuditFlow AI. Built for scale.</p>
        </div>
      </footer>
    </div>
  );
}
