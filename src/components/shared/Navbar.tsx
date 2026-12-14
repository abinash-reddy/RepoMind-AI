"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Info, Menu, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GitHubIcon } from "@/components/shared/GitHubIcon";
import { AboutModal } from "@/components/shared/AboutModal";

interface NavbarProps {
  activeRepoName?: string;
  onResetToHome?: () => void;
}

const NAV_LINKS = [
  { label: "Dashboard", href: "#dashboard" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Examples", href: "#examples" },
] as const;

export function Navbar({ activeRepoName, onResetToHome }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [aboutOpen, setAboutOpen] = React.useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#E5EAF2] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Royal Blue Logo + Vibrant Pink AI badge */}
          <Link
            href="/"
            onClick={(e) => {
              if (onResetToHome) {
                e.preventDefault();
                onResetToHome();
              }
              setMobileOpen(false);
            }}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0049B7] text-white shadow-sm shadow-[#0049B7]/25 transition-transform duration-200 group-hover:scale-105">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-[#101828]">
                RepoMind AI
              </span>
              <Badge
                variant="pink"
                className="px-2 py-0 text-[10px] font-bold uppercase tracking-wider"
              >
                AI
              </Badge>
            </div>
          </Link>

          {/* Center: Dark Navy Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {activeRepoName ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onResetToHome}
                className="gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Analyze another repo</span>
              </Button>
            ) : (
              NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-[#101828] transition-colors hover:text-[#FF1D58]"
                >
                  {item.label}
                </a>
              ))
            )}
          </nav>

          {/* Right: GitHub + About + Mobile toggle */}
          <div className="flex items-center gap-2">
            <a
              href="https://github.com/abinash-reddy/RepoMind-AI"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E5EAF2] bg-white px-3 text-xs font-medium text-[#101828] transition-all hover:border-[#0049B7] hover:bg-[#F8FAFC] hover:text-[#0049B7]"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setAboutOpen(true)}
              className="hidden sm:inline-flex h-9 gap-1.5"
            >
              <Info className="h-3.5 w-3.5" />
              <span>About</span>
            </Button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5EAF2] bg-white text-[#101828] hover:bg-[#F8FAFC] md:hidden cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Dropdown */}
        {mobileOpen && (
          <div className="border-t border-slate-200/80 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {activeRepoName ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    onResetToHome?.();
                  }}
                  className="justify-start gap-2"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Analyze another repo</span>
                </Button>
              ) : (
                NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-medium text-[#101828] hover:bg-[#F8FAFC] hover:text-[#FF1D58]"
                  >
                    {item.label}
                  </a>
                ))
              )}

              <div className="mt-2 flex items-center gap-2 border-t border-slate-100 pt-3">
                <a
                  href="https://github.com/abinash-reddy/RepoMind-AI"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    setAboutOpen(true);
                  }}
                  className="flex-1 h-9 gap-1.5"
                >
                  <Info className="h-3.5 w-3.5" />
                  <span>About</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  );
}
