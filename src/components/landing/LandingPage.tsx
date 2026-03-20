"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  Shield,
  Zap,
  BarChart3,
  Newspaper,
  Brain,
  Scale,
  Search,
  TrendingUp,
  Lightbulb,
  ArrowRight,
  Rss,
  Clock,
  Layers,
  ChevronRight,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Scroll-reveal observer                                             */
/* ------------------------------------------------------------------ */

function useRevealOnScroll() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/* ------------------------------------------------------------------ */
/*  Navbar                                                             */
/* ------------------------------------------------------------------ */

function Navbar() {
  useEffect(() => {
    const nav = document.getElementById("landing-nav");
    if (!nav) return;

    const onScroll = () => {
      if (window.scrollY > 40) {
        nav.classList.add("bg-zinc-950/80", "backdrop-blur-lg", "border-b", "border-zinc-800/60");
        nav.classList.remove("bg-transparent");
      } else {
        nav.classList.remove("bg-zinc-950/80", "backdrop-blur-lg", "border-b", "border-zinc-800/60");
        nav.classList.add("bg-transparent");
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      id="landing-nav"
      className="fixed inset-x-0 top-0 z-50 bg-transparent transition-all duration-300"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <Shield className="h-6 w-6 -translate-y-px text-sentinel-blue" />
          <span className="text-lg font-semibold tracking-tight text-white">
            Sentinel
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-sentinel-blue px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-600 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 pt-16">
      {/* Grid background */}
      <div className="bg-grid pointer-events-none absolute inset-0" />

      {/* Radial glow */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="h-[700px] w-[700px] rounded-full bg-blue-500/8 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        {/* Badge */}
        <div className="animate-fade-up mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-4 py-1.5">
          <Zap className="h-3.5 w-3.5 text-sentinel-gold" />
          <span className="text-xs font-medium text-zinc-400">
            AI-powered investment research
          </span>
        </div>

        <h1 className="animate-fade-up animate-delay-100 text-5xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Your AI{" "}
          <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
            Research Analyst
          </span>
        </h1>

        <p className="animate-fade-up animate-delay-200 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400 sm:text-xl">
          Sentinel monitors your portfolio, analyses every stock, and tells you
          what actually matters&nbsp;&mdash; through the lens of a long-term
          investor.
        </p>

        <div className="animate-fade-up animate-delay-400 mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-lg bg-sentinel-blue px-7 py-3.5 text-sm font-semibold text-white transition-all hover:bg-blue-600 hover:shadow-[0_0_32px_rgba(59,130,246,0.35)]"
          >
            Get Started Free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#features"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-7 py-3.5 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
          >
            See How It Works
          </a>
        </div>

        {/* Mock dashboard preview */}
        <div className="animate-fade-up animate-delay-600 mx-auto mt-20 max-w-3xl">
          <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 p-1 shadow-2xl shadow-blue-500/5">
            <div className="rounded-lg border border-zinc-800/40 bg-zinc-950 p-6">
              {/* Fake toolbar */}
              <div className="mb-6 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-zinc-800" />
                <div className="h-3 w-3 rounded-full bg-zinc-800" />
                <div className="h-3 w-3 rounded-full bg-zinc-800" />
                <div className="ml-4 h-4 w-48 rounded bg-zinc-800/60" />
              </div>
              {/* Fake content rows */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-16 rounded bg-sentinel-blue/20" />
                  <div className="h-4 flex-1 rounded bg-zinc-800/60" />
                  <div className="h-4 w-20 rounded bg-sentinel-green/20" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-16 rounded bg-zinc-800/40" />
                  <div className="h-4 flex-1 rounded bg-zinc-800/40" />
                  <div className="h-4 w-20 rounded bg-sentinel-red/20" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-16 rounded bg-zinc-800/40" />
                  <div className="h-4 flex-1 rounded bg-zinc-800/40" />
                  <div className="h-4 w-20 rounded bg-sentinel-green/20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Problem                                                            */
/* ------------------------------------------------------------------ */

const problems = [
  {
    icon: Rss,
    title: "News is for day-traders",
    desc: "Financial news is optimised for clicks and short-term moves, not the insights long-term investors actually need.",
  },
  {
    icon: Layers,
    title: "Research is scattered",
    desc: "Fundamentals on one site, news on another, charts somewhere else. No single source connects the dots.",
  },
  {
    icon: Clock,
    title: "Nobody remembers context",
    desc: "You set a thesis 6 months ago. Now what changed? Tracking everything across your watchlist is exhausting.",
  },
  {
    icon: Scale,
    title: "Comparing is painful",
    desc: "Side-by-side stock analysis means juggling tabs, spreadsheets, and conflicting data formats.",
  },
];

function ProblemSection() {
  return (
    <section className="relative bg-zinc-950 py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            The problem with investment research
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Retail investors are stuck with tools built for traders, analysts, or
            institutions&nbsp;&mdash; not people investing for the long term.
          </p>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2">
          {problems.map((p, i) => (
            <div
              key={p.title}
              className={`reveal reveal-delay-${i + 1} rounded-xl border border-zinc-800/60 bg-zinc-900/40 p-6`}
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-800">
                <p.icon className="h-5 w-5 text-zinc-400" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-100">
                {p.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Features                                                           */
/* ------------------------------------------------------------------ */

const features = [
  {
    icon: Brain,
    title: "Daily Briefing",
    tagline: "Your personalised morning update",
    desc: "Every day, Sentinel analyses your entire watchlist and delivers a concise briefing — market moves, watchlist highlights, and upcoming events.",
    color: "text-sentinel-blue",
    bg: "bg-sentinel-blue/10",
  },
  {
    icon: Search,
    title: "AI Analysis",
    tagline: "Deep-dive research in seconds",
    desc: "Full fundamental analysis with bull/bear cases, valuation checks, and a clear verdict — all powered by Claude, sourced from real market data.",
    color: "text-sentinel-green",
    bg: "bg-sentinel-green/10",
  },
  {
    icon: BarChart3,
    title: "Compare Tool",
    tagline: "Side-by-side, AI-powered",
    desc: "Select 2-3 stocks and get an instant comparison with metrics tables, detailed analysis, and a recommendation — no spreadsheets needed.",
    color: "text-sentinel-gold",
    bg: "bg-sentinel-gold/10",
  },
  {
    icon: Newspaper,
    title: "Smart News",
    tagline: "Only what matters",
    desc: "AI scores every news article for relevance to long-term investors. Filter out the noise and focus on what actually moves your thesis.",
    color: "text-sentinel-red",
    bg: "bg-sentinel-red/10",
  },
];

function FeatureSection() {
  return (
    <section id="features" className="relative bg-zinc-950 py-32 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Everything a long-term investor needs
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            One platform that connects your watchlist, market data, and
            AI-powered analysis.
          </p>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`reveal reveal-delay-${i + 1} group rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-6 transition-colors hover:border-zinc-700/60 hover:bg-zinc-900/50`}
            >
              <div
                className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${f.bg}`}
              >
                <f.icon className={`h-5 w-5 ${f.color}`} />
              </div>
              <h3 className="text-lg font-semibold text-zinc-100">
                {f.title}
              </h3>
              <p className={`mt-1 text-sm font-medium ${f.color}`}>
                {f.tagline}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  How It Works                                                       */
/* ------------------------------------------------------------------ */

const steps = [
  {
    num: "01",
    title: "Build your watchlist",
    desc: "Add the stocks and ETFs you care about. Set price targets, tag by theme, organise however you want.",
    icon: TrendingUp,
  },
  {
    num: "02",
    title: "Get AI analysis",
    desc: "Sentinel fetches real-time data and runs deep analysis — fundamentals, news, valuation, sentiment — all through Claude.",
    icon: Brain,
  },
  {
    num: "03",
    title: "Make smarter decisions",
    desc: "Daily briefings, comparison tools, and scored news keep you informed without the noise. Research, not reaction.",
    icon: Lightbulb,
  },
];

function HowItWorksSection() {
  return (
    <section className="relative bg-zinc-950 py-32">
      <div className="mx-auto max-w-5xl px-6">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            How it works
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Three steps to better investment research.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <div
              key={s.num}
              className={`reveal reveal-delay-${i + 1} relative`}
            >
              {/* Connector line (between cards on md+) */}
              {i < steps.length - 1 && (
                <div className="pointer-events-none absolute top-12 right-0 hidden w-8 translate-x-full md:block">
                  <ChevronRight className="mx-auto h-5 w-5 text-zinc-700" />
                </div>
              )}
              <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="font-mono text-2xl font-bold text-sentinel-blue">
                    {s.num}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-800">
                    <s.icon className="h-4.5 w-4.5 text-zinc-400" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-zinc-100">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Differentiator                                                     */
/* ------------------------------------------------------------------ */

const comparisons = [
  {
    name: "ChatGPT",
    problem: "No real-time data, no portfolio context, hallucination risk",
  },
  {
    name: "Yahoo Finance",
    problem: "Data overload, no AI synthesis, designed for traders",
  },
  {
    name: "Seeking Alpha",
    problem: "Paywalled opinions, inconsistent quality, clickbait headlines",
  },
  {
    name: "Bloomberg Terminal",
    problem: "$25k/year, designed for professionals, massive learning curve",
  },
];

function DifferentiatorSection() {
  return (
    <section className="relative bg-zinc-950 py-32">
      <div className="mx-auto max-w-5xl px-6">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Not another finance app
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Sentinel is built specifically for long-term investors who want
            clarity, not complexity.
          </p>
        </div>

        <div className="reveal mt-12 overflow-hidden rounded-xl border border-zinc-800/60">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800/60 bg-zinc-900/50">
                <th className="px-6 py-4 font-medium text-zinc-400">
                  Alternative
                </th>
                <th className="px-6 py-4 font-medium text-zinc-400">
                  The problem
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((c) => (
                <tr
                  key={c.name}
                  className="border-b border-zinc-800/40 last:border-0"
                >
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-zinc-200">
                    {c.name}
                  </td>
                  <td className="px-6 py-4 text-zinc-400">{c.problem}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="reveal mt-8 rounded-xl border border-sentinel-blue/20 bg-sentinel-blue/5 p-6 text-center">
          <p className="text-sm font-semibold text-sentinel-blue">
            Sentinel combines real-time market data with AI analysis
          </p>
          <p className="mt-2 text-sm text-zinc-400">
            Purpose-built for long-term investors. Real data, personalised
            context, no noise.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Final CTA                                                          */
/* ------------------------------------------------------------------ */

function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-zinc-950 py-32">
      {/* Glow */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2">
        <div className="h-[400px] w-[600px] rounded-full bg-blue-500/6 blur-[100px]" />
      </div>

      <div className="reveal relative z-10 mx-auto max-w-2xl px-6 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Ready to invest smarter?
        </h2>
        <p className="mt-4 text-lg text-zinc-400">
          Join Sentinel and get AI-powered research for every stock in your
          portfolio.
        </p>
        <div className="mt-8">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-lg bg-sentinel-blue px-8 py-4 text-sm font-semibold text-white transition-all hover:bg-blue-600 hover:shadow-[0_0_32px_rgba(59,130,246,0.35)]"
          >
            Get Started Free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <p className="mt-4 text-xs text-zinc-500">
          No credit card required
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */

function Footer() {
  return (
    <footer className="border-t border-zinc-800/60 bg-zinc-950 py-12">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-sentinel-blue" />
            <span className="text-sm font-semibold text-zinc-300">
              Sentinel
            </span>
          </div>
          <p className="max-w-md text-center text-xs leading-relaxed text-zinc-500 sm:text-right">
            AI-generated analysis for educational purposes only. Not financial
            advice. Always do your own research.
          </p>
        </div>
        <div className="mt-8 text-center text-xs text-zinc-600">
          &copy; {new Date().getFullYear()} Sentinel. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export function LandingPage() {
  useRevealOnScroll();

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />
      <Hero />
      <ProblemSection />
      <FeatureSection />
      <HowItWorksSection />
      <DifferentiatorSection />
      <CtaSection />
      <Footer />
    </div>
  );
}
