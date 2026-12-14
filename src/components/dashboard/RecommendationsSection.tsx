import { BookOpen, Lightbulb, AlertTriangle, Wrench } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RecommendationItem } from "@/types/repository";

interface RecommendationsSectionProps {
  recommendations: RecommendationItem[];
}

const CATEGORY_META = {
  Documentation: {
    icon: BookOpen,
    badge: "blue" as const,
  },
  Maintainability: {
    icon: Wrench,
    badge: "rose" as const,
  },
  "Missing Info": {
    icon: AlertTriangle,
    badge: "amber" as const,
  },
};

export function RecommendationsSection({
  recommendations,
}: RecommendationsSectionProps) {
  return (
    <section id="recommendations" className="scroll-mt-24">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF685] text-[#101828]">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-[#0049B7]">Recommendations</CardTitle>
              <CardDescription>
                Documentation improvements, maintainability suggestions, and
                possible missing project information
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {recommendations.map((item) => {
              const meta = CATEGORY_META[item.category];
              const Icon = meta.icon;
              const isHighPriority = item.priority === "High";

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isHighPriority
                      ? "border-[#101828]/15 bg-[#FFF685]/35"
                      : "border-[#E5EAF2] bg-white hover:border-[#0049B7]/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={meta.badge}>
                        <Icon className="h-3 w-3" />
                        <span>{item.category}</span>
                      </Badge>
                      <span
                        className={`text-[11px] font-semibold ${
                          isHighPriority ? "text-[#FF1D58]" : "text-[#526078]"
                        }`}
                      >
                        {item.priority} priority
                      </span>
                    </div>

                    <h4 className="mt-3 text-sm font-semibold text-[#101828]">
                      {item.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>

                  <p className="mt-4 border-t border-slate-100 pt-2.5 font-mono text-[11px] text-slate-500">
                    Basis: {item.evidence}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
