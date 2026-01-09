import Link from "next/link";
import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";

const features = [
  {
    title: "Script-ready outputs",
    description: "Turn raw notes into polished reports and teleprompter scripts in one workflow.",
  },
  {
    title: "Templates that scale",
    description: "Build reusable templates with Markdown or HTML outputs across teams.",
  },
  {
    title: "Local-only recording",
    description: "Record with a premium teleprompter while keeping video files on device only.",
  },
  {
    title: "BYO AI keys",
    description: "Premium teams stay in control by using their own Gemini or OpenAI keys.",
  },
  {
    title: "Plan guardrails",
    description: "Set free vs premium capabilities with simple plan flags.",
  },
  {
    title: "History & reuse",
    description: "Save every generation for quick edits, reruns, and teleprompter recall.",
  },
];

const steps = [
  {
    title: "Capture",
    description: "Paste raw input or meeting notes into a template-driven workflow.",
  },
  {
    title: "Generate",
    description: "Create reports and teleprompter scripts with manual or AI modes.",
  },
  {
    title: "Deliver",
    description: "Record locally, download, and publish on your own terms.",
  },
];

const faqs = [
  {
    q: "Does Gera store my videos?",
    a: "No. Teleprompter recordings stay on your device only, with local preview and download.",
  },
  {
    q: "Can I use Gera without AI?",
    a: "Yes. The free plan supports manual workflows and templates without AI calls.",
  },
  {
    q: "Which AI providers are supported?",
    a: "Premium plans support BYO keys for Gemini or OpenAI, configurable in settings.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-base text-white">
      <div className="bg-hero-gradient">
        <MarketingNav />
        <section className="container-page py-16">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-6">
              <p className="label">Micro-SaaS for scripted video workflows</p>
              <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
                Ship polished updates fast with AI-assisted reports and teleprompter scripts.
              </h1>
              <p className="text-lg text-white/70">
                Gera helps teams transform rough notes into ready-to-record scripts while keeping
                every recording entirely on-device.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link className="btn-primary" href="/signup">
                  Start for free
                </Link>
                <Link className="btn-secondary" href="/login">
                  View dashboard
                </Link>
              </div>
              <div className="flex items-center gap-6 text-sm text-white/60">
                <span>Local-only teleprompter recording</span>
                <span>BYO AI keys</span>
              </div>
            </div>
            <div className="card p-6">
              <div className="space-y-4">
                <div className="h-48 rounded-xl border border-white/10 bg-gradient-to-br from-indigo-500/20 via-transparent to-sky-500/30" />
                <div className="grid gap-3 text-sm text-white/70">
                  <p>Preview the modern teleprompter with live camera overlay.</p>
                  <p>Capture reports and scripts in one place.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section id="features" className="container-page py-16">
        <div className="flex flex-col gap-4 text-center">
          <p className="label">Features</p>
          <h2 className="text-3xl font-semibold">Everything you need for a lean content pipeline</h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="card p-6">
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-white/70">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="container-page py-16">
        <div className="grid gap-8 lg:grid-cols-[0.4fr_0.6fr]">
          <div>
            <p className="label">How it works</p>
            <h2 className="mt-4 text-3xl font-semibold">From raw input to camera-ready</h2>
            <p className="mt-4 text-white/70">
              A focused workflow that keeps your content organized, with no bloated steps.
            </p>
          </div>
          <div className="grid gap-4">
            {steps.map((step, index) => (
              <div key={step.title} className="card flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold">
                  0{index + 1}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm text-white/70">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-8 rounded-3xl border border-white/10 bg-white/5 p-10 lg:grid-cols-[0.6fr_0.4fr] lg:items-center">
          <div>
            <p className="label">Demo preview</p>
            <h2 className="mt-3 text-3xl font-semibold">See the teleprompter experience</h2>
            <p className="mt-4 text-white/70">
              Preview the overlay, camera feed, and script controls with smooth playback.
            </p>
            <Link className="btn-primary mt-6 inline-flex" href="/signup">
              Try the demo
            </Link>
          </div>
          <div className="card h-56" />
        </div>
      </section>

      <section id="pricing" className="container-page py-16">
        <div className="text-center">
          <p className="label">Pricing</p>
          <h2 className="mt-4 text-3xl font-semibold">Simple plans with clear guardrails</h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="card p-8">
            <h3 className="text-xl font-semibold">Free</h3>
            <p className="mt-2 text-sm text-white/70">Manual workflows for solo creators.</p>
            <ul className="mt-6 space-y-3 text-sm text-white/70">
              <li>Template builder</li>
              <li>Manual report + teleprompter creation</li>
              <li>Local-only teleprompter recording</li>
              <li>Optional limited daily AI runs</li>
            </ul>
            <Link className="btn-secondary mt-8 inline-flex" href="/signup">
              Start free
            </Link>
          </div>
          <div className="card border border-indigo-400/40 p-8">
            <h3 className="text-xl font-semibold">Premium</h3>
            <p className="mt-2 text-sm text-white/70">Bring your own AI keys for speed.</p>
            <ul className="mt-6 space-y-3 text-sm text-white/70">
              <li>BYO Gemini / OpenAI keys</li>
              <li>AI generate + refine + versions</li>
              <li>Usage analytics & history</li>
              <li>Priority template workflows</li>
            </ul>
            <Link className="btn-primary mt-8 inline-flex" href="/signup">
              Go premium
            </Link>
          </div>
        </div>
      </section>

      <section id="faq" className="container-page py-16">
        <div className="text-center">
          <p className="label">FAQ</p>
          <h2 className="mt-4 text-3xl font-semibold">Answers to keep you moving</h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {faqs.map((faq) => (
            <div key={faq.q} className="card p-6">
              <h3 className="text-base font-semibold">{faq.q}</h3>
              <p className="mt-2 text-sm text-white/70">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
