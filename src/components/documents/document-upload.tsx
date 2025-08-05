"use client";

import { useState, useCallback } from "react";
import { Upload, File, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: "uploading" | "processing" | "complete" | "error";
  documentType?: string;
}

const ACCEPTED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/tiff",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const MAX_SIZE = 25 * 1024 * 1024; // 25MB

const DOCUMENT_TYPES = [
  { value: "INSURANCE_CARD", label: "Insurance Card" },
  { value: "REFERRAL_LETTER", label: "Referral Letter" },
  { value: "MEDICAL_RECORDS", label: "Medical Records" },
  { value: "CONSENT_FORM", label: "Consent Form" },
  { value: "IDENTIFICATION", label: "ID Document" },
  { value: "ASSESSMENT", label: "Assessment Report" },
  { value: "OTHER", label: "Other" },
];

interface DocumentUploadProps {
  patientId: string;
  onUploadComplete?: (doc: any) => void;
}

export function DocumentUpload({ patientId, onUploadComplete }: DocumentUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = useCallback(
    async (fileList: FileList) => {
      const newFiles = Array.from(fileList).filter((file) => {
        if (!ACCEPTED_TYPES.includes(file.type)) {
          alert(`File type not supported: ${file.name}`);
          return false;
        }
        if (file.size > MAX_SIZE) {
          alert(`File too large (max 25MB): ${file.name}`);
          return false;
        }
        return true;
      });

      for (const file of newFiles) {
        const uploadFile: UploadedFile = {
          id: crypto.randomUUID(),
          name: file.name,
          size: file.size,
          type: file.type,
          status: "uploading",
        };

        setFiles((prev) => [...prev, uploadFile]);

        try {
          const presignRes = await fetch("/api/documents/upload-url", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              patientId,
              fileName: file.name,
              contentType: file.type,
              fileSize: file.size,
            }),
          });

          const { uploadUrl, documentId, fileKey } = await presignRes.json();

          await fetch(uploadUrl, {
            method: "PUT",
            body: file,
            headers: { "Content-Type": file.type },
          });

          setFiles((prev) =>
            prev.map((f) =>
              f.id === uploadFile.id ? { ...f, status: "processing" } : f
            )
          );

          const processRes = await fetch("/api/documents/process", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ documentId, fileKey }),
          });

          const result = await processRes.json();

          setFiles((prev) =>
            prev.map((f) =>
              f.id === uploadFile.id
                ? { ...f, status: "complete", documentType: result.documentType }
                : f
            )
          );

          onUploadComplete?.(result);
        } catch {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === uploadFile.id ? { ...f, status: "error" } : f
            )
          );
        }
      }
    },
    [patientId, onUploadComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Documents</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className={cn(
            "relative rounded-lg border-2 border-dashed p-8 text-center transition-colors",
            dragActive
              ? "border-primary bg-primary/5"
              : "border-gray-300 hover:border-primary/50"
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
        >
          <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium">
            Drag and drop files here, or click to browse
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            PDF, JPEG, PNG, TIFF, DOCX — Max 25MB per file
          </p>
          <input
            type="file"
            multiple
            accept={ACCEPTED_TYPES.join(",")}
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
        </div>

        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <File className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatSize(file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {file.status === "uploading" && (
                    <Badge variant="secondary">
                      <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      Uploading
                    </Badge>
                  )}
                  {file.status === "processing" && (
                    <Badge variant="warning">
                      <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      Processing
                    </Badge>
                  )}
                  {file.status === "complete" && (
                    <Badge variant="success">Complete</Badge>
                  )}
                  {file.status === "error" && (
                    <Badge variant="destructive">Error</Badge>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(file.id)}
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          <p className="font-medium">Accepted document types:</p>
          <ul className="mt-1 list-inside list-disc">
            {DOCUMENT_TYPES.map((t) => (
              <li key={t.value}>{t.label}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
