"use client";

import { useState, type ReactElement } from "react";
import { ArrowLeft } from "lucide-react";

import RepositorySearch from "./search";
import FileTreeView from "./tree-view";
import FileContentViewer from "./content-viewer";
import MobileFileDialog from "./file-dialog";
import { Button } from "./ui/button";
import type { GitHubItem, FileContent, RepoStats } from "@/types";
import { fetchGithubApi } from "@/lib/utils";

export default function GitHubExplorer(): ReactElement {
  const [repoUrl, setRepoUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [repoData, setRepoData] = useState<GitHubItem[] | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileContent | null>(null);
  const [fileLoading, setFileLoading] = useState<boolean>(false);
  const [showFileDialog, setShowFileDialog] = useState<boolean>(false);
  const [repoInfo, setRepoInfo] = useState<{
    owner: string;
    repo: string;
  } | null>(null);
  const [repoStats, setRepoStats] = useState<RepoStats | null>(null);

  const parseGitHubUrl = (url: string) => {
    const regex = /github\.com\/([^/]+)\/([^/]+)/;
    const match = url.match(regex);
    if (match) {
      return { owner: match[1], repo: match[2].replace(".git", "") };
    }
    return null;
  };

  const fetchRepoStructure = async (urlOverride?: string) => {
    const urlToUse = urlOverride || repoUrl;

    if (!urlToUse.trim()) {
      setError("Please enter a GitHub repository URL");
      return;
    }

    const parsed = parseGitHubUrl(urlToUse);
    if (!parsed) {
      setError(
        "Invalid GitHub URL. Please use format: https://github.com/owner/repo",
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetchGithubApi(
        `/api/github-repo?owner=${parsed.owner}&repo=${parsed.repo}`,
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch repository");
      }

      setRepoData(data.structure);
      setRepoInfo(parsed);
      setRepoStats(data.repoStats);
      setRepoUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setRepoData(null);
      setRepoInfo(null);
      setRepoStats(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFileClick = async (filePath: string) => {
    if (!repoInfo) return;

    setFileLoading(true);
    try {
      const response = await fetchGithubApi(
        `/api/github-file?owner=${repoInfo.owner}&repo=${repoInfo.repo}&path=${filePath}`,
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch file content");
      }

      setSelectedFile(data);

      if (window.innerWidth < 1024) {
        setShowFileDialog(true);
      }
    } catch (err) {
      console.error("Error fetching file:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load file content",
      );
    } finally {
      setFileLoading(false);
    }
  };

  const handleBackToSearch = () => {
    setRepoData(null);
    setRepoInfo(null);
    setSelectedFile(null);
    setError("");
    setRepoStats(null);
  };

  return (
    <>
      {!repoData && (
        <RepositorySearch
          repoUrl={repoUrl}
          setRepoUrl={setRepoUrl}
          loading={loading}
          error={error}
          onFetchRepo={(url) => fetchRepoStructure(url)}
        />
      )}

      {repoData && repoInfo && (
        <>
          <div className="mb-4">
            <Button
              variant="outline"
              onClick={handleBackToSearch}
              className="flex items-center gap-2 bg-transparent"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Search
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <FileTreeView
              repoData={repoData}
              repoInfo={repoInfo}
              repoStats={repoStats}
              onFileClick={handleFileClick}
            />

            <FileContentViewer
              selectedFile={selectedFile}
              fileLoading={fileLoading}
              repoInfo={repoInfo}
              className="hidden lg:block"
            />
          </div>
        </>
      )}

      <MobileFileDialog
        open={showFileDialog}
        onOpenChange={setShowFileDialog}
        selectedFile={selectedFile}
        fileLoading={fileLoading}
        repoInfo={repoInfo}
      />
    </>
  );
}
