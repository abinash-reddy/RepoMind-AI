"use client";

import * as React from "react";
import {
  ExternalLink,
  MessageSquareText,
  Send,
  Sparkles,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { AssistantCitation, RepositoryAnalysis } from "@/types/repository";

interface AssistantSectionProps {
  repo: RepositoryAnalysis;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: AssistantCitation[];
}

export function AssistantSection({ repo }: AssistantSectionProps) {
  const [messages, setMessages] = React.useState<ChatMessage[]>(() => {
    const firstPreset = repo.assistant.presets[0];
    if (!firstPreset) return [];
    return [
      {
        id: "initial-q",
        role: "user",
        content: firstPreset.question,
      },
      {
        id: "initial-a",
        role: "assistant",
        content: firstPreset.answer,
        citations: firstPreset.citations,
      },
    ];
  });

  const [questionInput, setQuestionInput] = React.useState("");
  const [isAsking, setIsAsking] = React.useState(false);
  const messageSeqRef = React.useRef(0);

  const askQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isAsking) return;

    messageSeqRef.current += 1;
    const userMsgId = `u-${messageSeqRef.current}`;
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "user", content: trimmed },
    ]);
    setQuestionInput("");

    setIsAsking(true);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: repo.overview.url,
          question: trimmed,
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        citations?: AssistantCitation[];
        error?: string;
      };

      messageSeqRef.current += 1;
      const assistantMsgId = `a-${messageSeqRef.current}`;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: "assistant",
          content:
            res.ok && data.answer
              ? data.answer
              : data.error ??
                "Unable to retrieve relevant files for this question.",
          citations: data.citations,
        },
      ]);
    } catch {
      messageSeqRef.current += 1;
      const errorMsgId = `a-${messageSeqRef.current}`;
      setMessages((prev) => [
        ...prev,
        {
          id: errorMsgId,
          role: "assistant",
          content: "Network error while querying relevant repository files.",
        },
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <section id="assistant" className="scroll-mt-24">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF1D58]/10 text-[#FF1D58]">
                <MessageSquareText className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-[#0049B7]">
                  AI Repository Assistant
                </CardTitle>
                <CardDescription>
                  Ask follow-up questions grounded in retrieved repository
                  information
                </CardDescription>
              </div>
            </div>
            <Badge variant="pink">Live File Retrieval</Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Suggested Questions */}
          <div className="flex flex-wrap gap-2">
            {repo.assistant.suggestedQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => askQuestion(q)}
                className="rounded-full border border-[#0049B7]/25 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0049B7] transition-colors hover:border-[#0049B7] hover:bg-white cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Conversation Thread */}
          <div className="space-y-3 rounded-2xl border border-[#E5EAF2] bg-[#F8FAFC] p-4 max-h-96 overflow-y-auto">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#0049B7] text-white shadow-xs"
                      : "border border-[#E5EAF2] bg-white text-[#101828]"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#FF1D58]">
                      <Sparkles className="h-3 w-3" />
                      <span>RepoMind Analyst</span>
                    </div>
                  )}
                  <p>{msg.content}</p>

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#E5EAF2] pt-2">
                      {msg.citations.map((c) => (
                        <a
                          key={c.path}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-[#00D0FF]/50 bg-[#00D0FF]/12 px-2 py-0.5 font-mono text-[11px] text-[#101828] hover:border-[#0049B7] hover:text-[#0049B7]"
                        >
                          <span>{c.label}</span>
                          <ExternalLink className="h-2.5 w-2.5 text-[#0049B7]" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Question Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(questionInput);
            }}
            className="flex gap-2"
          >
            <Input
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder={`Ask about ${repo.overview.fullName} architecture, modules, or setup...`}
              aria-label="Ask a follow-up question about this repository"
            />
            <Button type="submit" disabled={!questionInput.trim() || isAsking}>
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isAsking ? "Searching..." : "Ask"}
              </span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
