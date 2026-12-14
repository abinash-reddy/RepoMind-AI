import {
  FolderSearch,
  Cpu,
  Network,
  MessageSquareCode,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const STEPS = [
  {
    step: "01",
    title: "Repository Ingestion",
    description:
      "Reads repository metadata, directory trees, README files, and package manifests to build a structured index.",
    icon: FolderSearch,
    tone: "bg-indigo-50 text-indigo-600 border-indigo-100",
  },
  {
    step: "02",
    title: "Stack & Config Detection",
    description:
      "Identifies programming languages, lockfiles, build tools, and frameworks backed directly by config evidence.",
    icon: Cpu,
    tone: "bg-violet-50 text-violet-600 border-violet-100",
  },
  {
    step: "03",
    title: "Architecture Synthesis",
    description:
      "Maps key modules, entry points, and data flow into a clear architectural overview and visual layer diagram.",
    icon: Network,
    tone: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    step: "04",
    title: "Grounded Assistant & Audit",
    description:
      "Answers follow-up questions with file citations and highlights documentation or maintainability gaps.",
    icon: MessageSquareCode,
    tone: "bg-purple-50 text-purple-600 border-purple-100",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            How the Agent Works
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            From raw repository URL to actionable engineering context
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            RepoMind AI combines deterministic file-tree parsing with
            evidence-grounded synthesis so every insight traces back to real
            files.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="relative overflow-hidden border-slate-200/80 transition-all hover:border-violet-200 hover:shadow-md hover:shadow-violet-500/5"
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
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
