import { type NextRequest, NextResponse } from "next/server";

import { fetchGithubApi } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");
  const path = searchParams.get("path");

  if (!owner || !repo || !path) {
    return NextResponse.json(
      { error: "Missing required parameters" },
      { status: 400 },
    );
  }

  try {
    const response = await fetchGithubApi(
      `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
    );

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
      }
      if (response.status === 403) {
        return NextResponse.json(
          { error: "API rate limit exceeded or repository is private" },
          { status: 403 },
        );
      }
      if (response.status === 401) {
        return NextResponse.json(
          { error: "Token invalid or Expired" },
          { status: 401 },
        );
      }
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.content && data.encoding === "base64") {
      const content = atob(data.content.replace(/\n/g, ""));
      return NextResponse.json({
        content,
        name: data.name,
        size: data.size,
        path: data.path,
      });
    }

    return NextResponse.json(
      { error: "Unable to decode file content" },
      { status: 400 },
    );
  } catch (error) {
    console.error("Error fetching file:", error);
    return NextResponse.json(
      { error: "Failed to fetch file content" },
      { status: 500 },
    );
  }
}
