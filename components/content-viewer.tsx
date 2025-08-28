"use client";

import { useState, type ReactElement } from "react";
import {
  Loader2,
  Copy,
  Check,
  FileText,
  Eye,
  EyeOff,
  Download,
} from "lucide-react";
import ClipboardJS from "clipboard";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { FileContent } from "@/types";

type FileContentViewerProps = {
  selectedFile: FileContent | null;
  fileLoading: boolean;
  repoInfo: { owner: string; repo: string } | null;
  className?: string;
  inDialog?: boolean;
};

export default function FileContentViewer({
  selectedFile,
  fileLoading,
  repoInfo,
  className,
  inDialog = false,
}: FileContentViewerProps): ReactElement {
  const [copied, setCopied] = useState<boolean>(false);
  const [showImagePreview, setShowImagePreview] = useState<boolean>(false);

  const copyToClipboard = () => {
    if (!selectedFile) return;

    const tempBtn = document.createElement("button");
    tempBtn.setAttribute("data-clipboard-text", selectedFile.content);
    document.body.appendChild(tempBtn);

    const clipboard = new ClipboardJS(tempBtn);

    clipboard.on("success", () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      clipboard.destroy();
      document.body.removeChild(tempBtn);
    });

    clipboard.on("error", (err) => {
      console.error("Failed to copy:", err);
      clipboard.destroy();
      document.body.removeChild(tempBtn);
    });

    tempBtn.click();
  };

  const downloadFile = async () => {
    if (!selectedFile || !repoInfo) return;

    if (isImageFile(selectedFile.name)) {
      const imageUrl = getImageUrl(selectedFile.path);
      try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = selectedFile.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error("Failed to download image:", err);
      }
    } else {
      const blob = new Blob([selectedFile.content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = selectedFile.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const isImageFile = (fileName: string) => {
    const imageExtensions = [
      ".jpg",
      ".jpeg",
      ".png",
      ".gif",
      ".svg",
      ".webp",
      ".bmp",
      ".ico",
    ];
    return imageExtensions.some((ext) => fileName.toLowerCase().endsWith(ext));
  };

  const getImageUrl = (filePath: string) => {
    if (!repoInfo) return "";
    return `https://raw.githubusercontent.com/${repoInfo.owner}/${repoInfo.repo}/main/${filePath}`;
  };

  const FileContentDisplay = () => (
    <div className="space-y-4">
      {selectedFile && (
        <div className="flex items-center justify-between">
          <div className="text-muted-foreground text-sm">
            {selectedFile.size} bytes • {selectedFile.path}
          </div>
          <div className="flex items-center gap-2">
            {isImageFile(selectedFile.name) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowImagePreview(!showImagePreview)}
                className="flex items-center justify-center gap-2 bg-transparent"
              >
                {showImagePreview ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {showImagePreview ? "Hide Preview" : "Preview"}
                </span>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={downloadFile}
              className="flex items-center justify-center gap-2 bg-transparent"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={copyToClipboard}
              className="flex items-center justify-center gap-2 bg-transparent"
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {copied ? "Copied!" : "Copy"}
              </span>
            </Button>
          </div>
        </div>
      )}

      {fileLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="ml-2">Loading file content...</span>
        </div>
      ) : selectedFile ? (
        <div className="space-y-4">
          {isImageFile(selectedFile.name) && showImagePreview ? (
            <div className="bg-muted/20 rounded-lg border p-4">
              <div className="flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImageUrl(selectedFile.path) || "/placeholder.svg"}
                  alt={selectedFile.name}
                  className="max-h-96 max-w-full rounded object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                    target.nextElementSibling?.classList.remove("hidden");
                  }}
                />
                <div className="text-muted-foreground hidden text-center">
                  <p>Failed to load image preview</p>
                  <p className="text-sm">
                    The image might be too large or in a private repository
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div
              className={cn(
                "overflow-auto rounded-lg border",
                inDialog ? "h-[60vh]" : "h-[68.8vh]",
              )}
            >
              <div className="bg-muted/20 flex">
                <div className="bg-muted/40 text-muted-foreground border-r px-3 py-4 font-mono text-sm select-none">
                  {selectedFile.content.split("\n").map((_, index) => (
                    <div key={index} className="text-right leading-6">
                      {index + 1}
                    </div>
                  ))}
                </div>
                <pre className="flex-1 overflow-x-auto p-4 font-mono text-sm whitespace-pre">
                  {selectedFile.content.split("\n").map((line, index) => (
                    <div key={index} className="leading-6">
                      {line || "\u00A0"}
                    </div>
                  ))}
                </pre>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-muted-foreground flex h-96 items-center justify-center">
          <div className="grid place-items-center text-center">
            <FileText className="mx-auto mb-2 h-12 w-12 opacity-50" />
            <p>Click on a file to view its content</p>
          </div>
        </div>
      )}
    </div>
  );

  if (inDialog) {
    return (
      <div className="overflow-auto">
        <FileContentDisplay />
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          {selectedFile ? selectedFile.name : "File Content"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <FileContentDisplay />
      </CardContent>
    </Card>
  );
}
