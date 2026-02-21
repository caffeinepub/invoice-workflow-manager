import { useState, useRef } from "react";
import { useUploadThreadPdf, useGetThreadPdfs, useGetCallerUserProfile } from "@/hooks/useQueries";
import { useActor } from "@/hooks/useActor";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, Upload, FileText, MessageSquare, Download } from "lucide-react";
import { toast } from "sonner";
import { ExternalBlob } from "@/backend";
import { formatDateTime } from "@/utils/format";

interface ThreadPdfUploadProps {
  invoiceId: bigint;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function ThreadPdfUpload({ invoiceId }: ThreadPdfUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);
  
  const { actor } = useActor();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: threadPdfs = [], isLoading: threadPdfsLoading } = useGetThreadPdfs(invoiceId);
  const uploadThreadPdf = useUploadThreadPdf();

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

    if (!userProfile?.name) {
      toast.error("User profile not loaded");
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
      await uploadThreadPdf.mutateAsync({
        invoiceId,
        fileId,
        uploaderName: userProfile.name,
      });

      toast.success("Thread PDF uploaded successfully");
      setUploadProgress(100);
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

  const handleDownload = async (fileId: string, uploaderName: string, uploadedAt: bigint) => {
    setDownloadingFileId(fileId);
    
    try {
      // Construct the blob storage URL from fileId
      const blobUrl = `${window.location.origin}/blob/${fileId}`;
      
      // Fetch the file data using ExternalBlob
      const blob = ExternalBlob.fromURL(blobUrl);
      const bytes = await blob.getBytes();
      
      // Create a Blob from the bytes
      const fileBlob = new Blob([bytes], { type: "application/pdf" });
      
      // Create a download URL
      const downloadUrl = URL.createObjectURL(fileBlob);
      
      // Create a temporary anchor element to trigger download
      const link = document.createElement("a");
      link.href = downloadUrl;
      
      // Create a descriptive filename
      const timestamp = new Date(Number(uploadedAt) / 1000000).toISOString().slice(0, 10);
      link.download = `invoice-pdf-${uploaderName}-${timestamp}.pdf`;
      
      // Trigger the download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
      
      toast.success("PDF downloaded successfully");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download PDF");
    } finally {
      setDownloadingFileId(null);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div>
            <Label className="text-base font-semibold flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Thread PDFs
            </Label>
            <p className="text-sm text-muted-foreground mt-1">
              Upload PDFs to share in the invoice thread (visible to all users)
            </p>
          </div>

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
              id="thread-pdf-input"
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
                  Upload Thread PDF
                </>
              )}
            </Button>
          </div>

          {threadPdfsLoading ? (
            <div className="space-y-2">
              <div className="h-16 bg-muted/30 rounded animate-pulse" />
              <div className="h-16 bg-muted/30 rounded animate-pulse" />
            </div>
          ) : threadPdfs.length > 0 ? (
            <div className="pt-2 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <FileText className="h-4 w-4" />
                <span className="font-medium">Uploaded PDFs ({threadPdfs.length})</span>
              </div>
              <div className="space-y-2">
                {threadPdfs.map((pdf, index) => (
                  <div
                    key={`${pdf.fileId}-${index}`}
                    className="p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{pdf.uploaderName}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(pdf.uploadedAt)}
                        </p>
                        <p className="text-xs text-muted-foreground/60 mt-1 truncate">
                          ID: {pdf.fileId.slice(0, 24)}...
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDownload(pdf.fileId, pdf.uploaderName, pdf.uploadedAt)}
                        disabled={downloadingFileId === pdf.fileId}
                        className="h-8 w-8 shrink-0"
                        title="Download PDF"
                      >
                        {downloadingFileId === pdf.fileId ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-center text-muted-foreground py-4">
              No thread PDFs uploaded yet
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            Only PDF files accepted. Maximum size: 10MB
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
