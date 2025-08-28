import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export async function fetchGithubApi(url: string): Promise<Response> {
  const headers = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "GitHub-Repo-Explorer",
    ...(process.env.GITHUB_TOKEN
      ? { Authorization: `token ${process.env.GITHUB_TOKEN}` }
      : {}),
  };

  return fetch(url, { headers });
}
