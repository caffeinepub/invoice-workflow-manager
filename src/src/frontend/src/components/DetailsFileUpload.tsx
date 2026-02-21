import { useState, useRef } from "react";
import type { FileType } from "@/backend.d.ts";
import { useUploadInvoiceDetails } from "@/hooks/useQueries";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, Upload, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { ExternalBlob } from "@/backend";

interface DetailsFileUploadProps {
  invoiceId: bigint;
  currentFileId?: string;
  onUploadSuccess?: () => void;
}

const ACCEPTED_TYPES = [".pdf", ".doc", ".docx", ".xls", ".xlsx"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

function getFileType(fileName: string): FileType | null {
  const ext = fileName.toLowerCase().split(".").pop();
  switch (ext) {
    case "pdf":
      return { pdf: null } as unknown as FileType;
    case "doc":
      return { doc: null } as unknown as FileType;
    case "docx":
      return { docx: null } as unknown as FileType;
    case "xls":
      return { xls: null } as unknown as FileType;
    case "xlsx":
      return { xlsx: null } as unknown as FileType;
    default:
      return null;
  }
}

export function DetailsFileUpload({
  invoiceId,
  currentFileId,
  onUploadSuccess,
}: DetailsFileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const uploadDetails = useUploadInvoiceDetails();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const fileType = getFileType(file.name);
    if (!fileType) {
      toast.error("Invalid file type. Please upload PDF, DOC, DOCX, XLS, or XLSX files.");
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      toast.error("File size must be less than 10MB");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Read file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      // Create ExternalBlob with progress tracking
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      // Get the blob URL which triggers the upload
      const blobUrl = blob.getDirectURL();
      
      // Extract fileId from the blob URL
      const fileId = blobUrl.split("/").pop() || "";

      // Upload to backend
      await uploadDetails.mutateAsync({
        invoiceId,
        fileId,
        fileType,
      });

      toast.success("Invoice details uploaded successfully");
      setUploadProgress(100);
      onUploadSuccess?.();
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload file");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div>
            <Label className="text-base font-semibold">Invoice Details Document</Label>
            <p className="text-sm text-muted-foreground mt-1">
              Upload supporting documents (PDF, DOC, DOCX, XLS, XLSX)
            </p>
          </div>

          {currentFileId && !isUploading && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
              <CheckCircle2 className="h-5 w-5 text-status-paid shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">File uploaded</p>
                <p className="text-xs text-muted-foreground">ID: {currentFileId.slice(0, 16)}...</p>
              </div>
            </div>
          )}

          {isUploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Uploading...</span>
                <span className="font-medium">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_TYPES.join(",")}
              onChange={handleFileSelect}
              disabled={isUploading}
              className="hidden"
              id="details-file-input"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full h-11"
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  {currentFileId ? "Replace Details Document" : "Upload Details Document"}
                </>
              )}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Maximum file size: 10MB
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
