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
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0049B7]/10 text-[#0049B7]">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-[#0049B7]">
                Installation Guide
              </CardTitle>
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
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0049B7]" />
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
                  <pre className="mt-2.5 overflow-x-auto rounded-lg border border-[#E5EAF2] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#101828]">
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
                  <pre className="mt-2 overflow-x-auto rounded-lg border border-[#00D0FF]/45 bg-[#00D0FF]/8 px-3 py-2 font-mono text-xs text-[#101828]">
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
