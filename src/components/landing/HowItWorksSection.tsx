import {
  BrainCircuit,
  FileSearch,
  GitBranch,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const STEPS = [
  {
    step: "01",
    title: "Submit Repository",
    description:
      "Paste any public GitHub repository URL. Strict validation ensures safe, read-only access.",
    icon: GitBranch,
    tone: "bg-[#0049B7]/10 text-[#0049B7] border-[#0049B7]/20",
  },
  {
    step: "02",
    title: "Agent Explores Files",
    description:
      "The agent fetches metadata, README, directory trees, language stats, and key manifests.",
    icon: FileSearch,
    tone: "bg-[#00D0FF]/15 text-[#101828] border-[#00D0FF]/45",
  },
  {
    step: "03",
    title: "AI Understands Architecture",
    description:
      "Gemini separates observed facts from architectural inferences and maps module relationships.",
    icon: BrainCircuit,
    tone: "bg-[#FF1D58]/10 text-[#FF1D58] border-[#FF1D58]/20",
  },
  {
    step: "04",
    title: "Receive Intelligence Report",
    description:
      "Inspect interactive diagrams, copy install commands, export Markdown, and ask follow-up questions.",
    icon: Sparkles,
    tone: "bg-[#FFF685] text-[#101828] border-[#101828]/15",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-[#E5EAF2] bg-[#F8FAFC] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#0049B7]/25 bg-white px-3 py-1 text-xs font-semibold text-[#0049B7]">
            How It Works
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            From GitHub URL to full codebase clarity in four steps
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#526078] sm:text-base">
            Every stage is grounded in live GitHub REST API evidence with
            strict execution bounds.
          </p>
        </div>

        <div className="relative mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Desktop horizontal connector line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 left-[12%] right-[12%] hidden h-0.5 bg-[#E5EAF2] lg:block"
          />

          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="relative z-10 border-[#E5EAF2] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#0049B7]/40 hover:shadow-lg hover:shadow-[#101828]/6"
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-[#F8FAFC] border border-[#E5EAF2] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#526078]">
                      Step {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-[#101828]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#526078]">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
