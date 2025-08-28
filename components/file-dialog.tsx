"use client";

import type { ReactElement } from "react";
import { FileText } from "lucide-react";

import FileContentViewer from "./content-viewer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { FileContent } from "@/types";

type MobileFileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedFile: FileContent | null;
  fileLoading: boolean;
  repoInfo: { owner: string; repo: string } | null;
};

export default function MobileFileDialog({
  open,
  onOpenChange,
  selectedFile,
  fileLoading,
  repoInfo,
}: MobileFileDialogProps): ReactElement {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-full max-w-[95vw]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {selectedFile ? selectedFile.name : "File Content"}
          </DialogTitle>
        </DialogHeader>
        <FileContentViewer
          selectedFile={selectedFile}
          fileLoading={fileLoading}
          repoInfo={repoInfo}
          inDialog={true}
        />
      </DialogContent>
    </Dialog>
  );
}
