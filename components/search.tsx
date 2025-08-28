"use client";

import type { ReactElement } from "react";
import { Loader2, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

type RepositorySearchProps = {
  repoUrl: string;
  setRepoUrl: (url: string) => void;
  loading: boolean;
  error: string;
  onFetchRepo: (url?: string) => void;
};

export default function RepositorySearch({
  repoUrl,
  setRepoUrl,
  loading,
  error,
  onFetchRepo,
}: RepositorySearchProps): ReactElement {
  const exampleUrls = [
    "https://github.com/SaiKaushikChintala/Brain-Theta",
  ] as const;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" /> Repository Search
        </CardTitle>
        <CardDescription>
          Paste a GitHub repository URL or try one of the examples below
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="https://github.com/owner/repository"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onFetchRepo()}
            className="flex-1"
          />
          <Button
            onClick={() => onFetchRepo()}
            disabled={loading}
            className="flex items-center justify-center gap-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="hidden sm:inline">Loading...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline">Explore</span>
              </>
            )}
          </Button>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Try these examples:</p>
          <div className="flex flex-wrap gap-2">
            {exampleUrls.map((url) => (
              <Button
                key={url}
                variant="outline"
                size="sm"
                onClick={() => {
                  setRepoUrl(url);
                  onFetchRepo(url);
                }}
                className="text-xs"
              >
                {url.split("/").slice(-2).join("/")}
              </Button>
            ))}
          </div>
        </div>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
