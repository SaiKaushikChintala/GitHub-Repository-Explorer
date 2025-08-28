"use client";

import type { ReactElement } from "react";
import { Github, Star, GitFork, Eye } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tree, Folder, File } from "@/components/ui/file-tree";
import type { GitHubItem, RepoStats } from "@/types";

type FileTreeViewProps = {
  repoData: GitHubItem[];
  repoInfo: { owner: string; repo: string };
  repoStats: RepoStats | null;
  onFileClick: (filePath: string, fileName: string) => void;
};

export default function FileTreeView({
  repoData,
  repoInfo,
  repoStats,
  onFileClick,
}: FileTreeViewProps): ReactElement {
  const renderTree = (items: GitHubItem[]) => {
    return items.map((item) => {
      if (item.type === "dir") {
        return (
          <Folder key={item.path} value={item.path} element={item.name}>
            {item.children && renderTree(item.children)}
          </Folder>
        );
      } else {
        return (
          <File
            key={item.path}
            value={item.path}
            onClick={() => onFileClick(item.path, item.name)}
            className="hover:bg-muted/50 cursor-pointer transition-colors"
          >
            {item.name}
          </File>
        );
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Github className="h-5 w-5" />
            {repoInfo.owner}/{repoInfo.repo}
          </div>

          {repoStats && (
            <div className="text-muted-foreground mt-1 flex items-center gap-3 text-sm sm:mt-0 sm:ml-auto">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4" />
                <span>{repoStats.stars.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <GitFork className="h-4 w-4" />
                <span>{repoStats.forks.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                <span>{repoStats.watchers.toLocaleString()}</span>
              </div>
            </div>
          )}
        </CardTitle>
        <CardDescription>
          Repository folder structure - Click on files to view content
          {repoStats && (repoStats.language || repoStats.description) && (
            <div className="mt-1 text-xs">
              {repoStats.language && (
                <span className="font-medium">
                  Language: {repoStats.language}
                </span>
              )}
              {repoStats.language && repoStats.description && <span> • </span>}
              {repoStats.description && <span>{repoStats.description}</span>}
            </div>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-muted/20 rounded-lg border p-4">
          <Tree
            className="h-[600px] overflow-auto"
            initialExpandedItems={[repoInfo.repo]}
          >
            <Folder value={repoInfo.repo} element={repoInfo.repo}>
              {renderTree(repoData)}
            </Folder>
          </Tree>
        </div>
      </CardContent>
    </Card>
  );
}
