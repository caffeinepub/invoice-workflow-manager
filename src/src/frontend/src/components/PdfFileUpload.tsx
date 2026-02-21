import { useState, useRef } from "react";
import { useUploadInvoicePdf } from "@/hooks/useQueries";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, Upload, FileText, CheckCircle2, History } from "lucide-react";
import { toast } from "sonner";
import { ExternalBlob } from "@/backend";

interface PdfFileUploadProps {
  invoiceId: bigint;
  currentPdfId?: string;
  pdfVersionIds: string[];
  onUploadSuccess?: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function PdfFileUpload({
  invoiceId,
  currentPdfId,
  pdfVersionIds,
  onUploadSuccess,
}: PdfFileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const uploadPdf = useUploadInvoicePdf();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Only PDF files are accepted");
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
      await uploadPdf.mutateAsync({
        invoiceId,
        fileId,
      });

      toast.success("Invoice PDF uploaded successfully");
      setUploadProgress(100);
      onUploadSuccess?.();
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload PDF");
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
            <Label className="text-base font-semibold">Invoice PDF</Label>
            <p className="text-sm text-muted-foreground mt-1">
              Upload the final invoice PDF document
            </p>
          </div>

          {currentPdfId && !isUploading && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
              <CheckCircle2 className="h-5 w-5 text-status-paid shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Current PDF</p>
                <p className="text-xs text-muted-foreground">ID: {currentPdfId.slice(0, 16)}...</p>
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
              accept=".pdf"
              onChange={handleFileSelect}
              disabled={isUploading}
              className="hidden"
              id="pdf-file-input"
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
                  {currentPdfId ? "Replace Invoice PDF" : "Upload Invoice PDF"}
                </>
              )}
            </Button>
          </div>

          {pdfVersionIds.length > 0 && (
            <div className="pt-2 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <History className="h-4 w-4" />
                <span className="font-medium">Previous Versions ({pdfVersionIds.length})</span>
              </div>
              <div className="space-y-1.5">
                {pdfVersionIds.map((versionId, index) => (
                  <div
                    key={versionId}
                    className="flex items-center gap-2 p-2 rounded bg-muted/30 text-xs"
                  >
                    <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-muted-foreground">Version {pdfVersionIds.length - index}</span>
                      <span className="text-muted-foreground/60 ml-2 truncate block">
                        {versionId.slice(0, 20)}...
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Only PDF files accepted. Maximum size: 10MB
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
