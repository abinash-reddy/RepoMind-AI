import {
  Cpu,
  FolderTree,
  MessageSquareCode,
  Network,
  ScanSearch,
  TerminalSquare,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const FEATURES = [
  {
    title: "Repository Analysis",
    description:
      "Instant overview of purpose, stars, forks, default branch, license, and observable documentation coverage.",
    icon: ScanSearch,
    accent: "border-[#0049B7]/20 hover:border-[#0049B7]",
    iconStyle: "bg-[#0049B7]/10 text-[#0049B7]",
  },
  {
    title: "Technology Detection",
    description:
      "Identifies programming languages, configuration files, frameworks, and key dependencies backed by manifest evidence.",
    icon: Cpu,
    accent: "border-[#FF1D58]/20 hover:border-[#FF1D58]",
    iconStyle: "bg-[#FF1D58]/10 text-[#FF1D58]",
  },
  {
    title: "Architecture Visualization",
    description:
      "Maps inspected modules, layered data flows, and separates observed facts from architectural inferences.",
    icon: Network,
    accent: "border-[#00D0FF]/45 hover:border-[#00D0FF]",
    iconStyle: "bg-[#00D0FF]/15 text-[#101828]",
  },
  {
    title: "Folder Structure Explorer",
    description:
      "Interactive expandable directory tree with file icons, paths, and direct links to source files on GitHub.",
    icon: FolderTree,
    accent: "border-[#101828]/15 hover:border-[#101828]/40",
    iconStyle: "bg-[#FFF685] text-[#101828]",
  },
  {
    title: "Installation Guide Generator",
    description:
      "Extracts prerequisites, install commands, and dev scripts from actual manifests with one-click copy.",
    icon: TerminalSquare,
    accent: "border-[#F75990]/35 hover:border-[#F75990]",
    iconStyle: "bg-[#F75990]/15 text-[#c81e5a]",
  },
  {
    title: "AI Repository Chat",
    description:
      "Ask follow-up questions about the current repository and receive answers grounded in retrieved source files.",
    icon: MessageSquareCode,
    accent: "border-[#0049B7]/20 hover:border-[#0049B7]",
    iconStyle: "bg-[#0049B7]/10 text-[#0049B7]",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#FF1D58]/25 bg-[#FF1D58]/10 px-3 py-1 text-xs font-semibold text-[#FF1D58]">
            Platform Capabilities
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            Everything you need to onboard to any codebase
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#526078] sm:text-base">
            Built for engineers, reviewers, and technical leads who want
            verified insights instead of guesswork.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Card
                key={feat.title}
                className={`group overflow-hidden bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#101828]/6 ${feat.accent}`}
              >
                <CardContent className="p-6">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${feat.iconStyle} transition-transform duration-200 group-hover:scale-105`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-[#101828]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#526078]">
                    {feat.description}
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
