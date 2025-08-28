import { type NextRequest, NextResponse } from "next/server";

import type { GitHubItem, RepoStats } from "@/types";
import { fetchGithubApi } from "@/lib/utils";

type GitHubApiItem = {
  name: string;
  type: string;
  path: string;
  download_url?: string;
};

async function fetchDirectoryContents(
  owner: string,
  repo: string,
  path = "",
): Promise<GitHubItem[]> {
  const response = await fetchGithubApi(
    `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Repository not found or is private");
    }
    if (response.status === 403) {
      throw new Error("API rate limit exceeded. Please try again later");
    }
    if (response.status === 401) {
      throw new Error("Token invalid or Expired");
    }

    throw new Error(`GitHub API error: ${response.status}`);
  }

  const data: GitHubApiItem[] = await response.json();

  const items: GitHubItem[] = [];

  for (const item of data) {
    const gitHubItem: GitHubItem = {
      name: item.name,
      type: item.type === "dir" ? "dir" : "file",
      path: item.path,
    };

    if (item.type === "dir" && path.split("/").length < 3) {
      try {
        gitHubItem.children = await fetchDirectoryContents(
          owner,
          repo,
          item.path,
        );
      } catch (error) {
        console.error("Failed to fetch directory contents:", error);
        gitHubItem.children = [];
      }
    }

    items.push(gitHubItem);
  }

  return items.sort((a, b) => {
    if (a.type !== b.type) {
      return a.type === "dir" ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}

async function fetchRepoStats(owner: string, repo: string): Promise<RepoStats> {
  const response = await fetchGithubApi(
    `https://api.github.com/repos/${owner}/${repo}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch repository stats: ${response.status}`);
  }

  const data = await response.json();

  return {
    stars: data.stargazers_count || 0,
    forks: data.forks_count || 0,
    watchers: data.watchers_count || 0,
    language: data.language,
    description: data.description,
    updatedAt: data.updated_at,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");

  if (!owner || !repo) {
    return NextResponse.json(
      { error: "Missing owner or repo parameter" },
      { status: 400 },
    );
  }

  try {
    const [structure, repoStats] = await Promise.all([
      fetchDirectoryContents(owner, repo),
      fetchRepoStats(owner, repo),
    ]);

    return NextResponse.json({
      owner,
      repo,
      structure,
      repoStats,
    });
  } catch (error) {
    console.error("Error fetching repository:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch repository",
      },
      { status: 500 },
    );
  }
}
