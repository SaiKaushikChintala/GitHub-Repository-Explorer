"use client";

import { type ReactElement } from "react";
import { Github } from "lucide-react";

import GitHubExplorer from "@/components/github-explorer";
import ThemeSwitch from "@/components/theme-switch";
import { Highlighter } from "@/components/ui/highlighter";

export default function Home(): ReactElement {
  return (
    <div className="bg-background min-h-[100dvh] p-4 sm:min-h-screen">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="mb-16 flex w-full flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Github className="h-6 w-6 flex-shrink-0 sm:h-8 sm:w-8" />
            <h1 className="truncate text-lg font-bold sm:text-3xl">
              <Highlighter action={"underline"} color={"#ff7f50"}>
                GitHub Repository Explorer
              </Highlighter>
            </h1>
          </div>
          <div className="flex-shrink-0">
            <ThemeSwitch />
          </div>
        </div>
        <GitHubExplorer />
      </div>
    </div>
  );
}
