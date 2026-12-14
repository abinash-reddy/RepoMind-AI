import { Terminal, Play, CheckCircle2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CopyButton } from "@/components/shared/CopyButton";
import type { RepositoryAnalysis } from "@/types/repository";

interface InstallationSectionProps {
  installation: RepositoryAnalysis["installation"];
}

export function InstallationSection({
  installation,
}: InstallationSectionProps) {
  return (
    <section id="installation" className="scroll-mt-24">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <CardTitle>Installation Guide</CardTitle>
              <CardDescription>{installation.evidenceNote}</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Prerequisites */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Prerequisites
            </h4>
            <ul className="grid gap-2 sm:grid-cols-2">
              {installation.prerequisites.map((req) => (
                <li
                  key={req}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 text-xs text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Install Commands */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Installation Commands
            </h4>
            <div className="space-y-2.5">
              {installation.installCommands.map((step) => (
                <div
                  key={step.command}
                  className="rounded-xl border border-slate-200/80 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        {step.title}
                      </p>
                      {step.note && (
                        <p className="text-[11px] text-slate-500">{step.note}</p>
                      )}
                    </div>
                    <CopyButton value={step.command} />
                  </div>
                  <pre className="mt-2.5 overflow-x-auto rounded-lg border border-violet-100 bg-violet-50/50 px-3 py-2 font-mono text-xs text-slate-800">
                    <code>{step.command}</code>
                  </pre>
                </div>
              ))}
            </div>
          </div>

          {/* Run Commands */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Play className="h-3.5 w-3.5 text-blue-500" />
              <span>Run & Verification Commands</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {installation.runCommands.map((step) => (
                <div
                  key={step.command}
                  className="rounded-xl border border-slate-200/80 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-800">
                      {step.title}
                    </p>
                    <CopyButton value={step.command} />
                  </div>
                  <pre className="mt-2 overflow-x-auto rounded-lg border border-blue-100 bg-blue-50/50 px-3 py-2 font-mono text-xs text-slate-800">
                    <code>{step.command}</code>
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
