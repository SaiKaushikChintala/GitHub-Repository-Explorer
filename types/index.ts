export type GitHubItem = {
  name: string;
  type: "file" | "dir";
  path: string;
  children?: GitHubItem[];
};

export type FileContent = {
  content: string;
  name: string;
  size: number;
  path: string;
};

export type RepoStats = {
  stars: number;
  forks: number;
  watchers: number;
  language: string | null;
  description: string | null;
  updatedAt: string;
};
