import { useState } from "react";
import { useParams, useNavigate } from "@tanstack/react-router";
import {
  useGetInvoice,
  useGetCallerUserProfile,
  useUpdateInvoiceStatus,
  useGetCommentsForInvoice,
  useAddComment,
  useDeleteInvoice,
} from "@/hooks/useQueries";
import type { Status } from "@/backend.d.ts";
import { formatCurrency, formatDate, formatDateTime } from "@/utils/format";
import { STATUS_LABELS, ALL_STATUSES } from "@/utils/status";
import { StatusBadge } from "@/components/StatusBadge";
import { DetailsFileUpload } from "@/components/DetailsFileUpload";
import { PdfFileUpload } from "@/components/PdfFileUpload";
import { ThreadPdfUpload } from "@/components/ThreadPdfUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Mail,
  Building2,
  Loader2,
  Send,
  Clock,
  Edit2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

export default function InvoiceDetailPage() {
  const { invoiceId } = useParams({ strict: false }) as { invoiceId: string };
  const navigate = useNavigate();
  const id = BigInt(invoiceId);

  const { data: invoice, isLoading: invoiceLoading } = useGetInvoice(id);
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: comments, isLoading: commentsLoading } = useGetCommentsForInvoice(id);
  const updateStatus = useUpdateInvoiceStatus();
  const addComment = useAddComment();
  const deleteInvoice = useDeleteInvoice();

  const [commentText, setCommentText] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const isInvoicer = userProfile?.role && typeof userProfile.role === "object" && "invoicer" in userProfile.role;
  const isInvoiceMaker = userProfile?.role && typeof userProfile.role === "object" && "invoiceMaker" in userProfile.role;
  const isOwner = userProfile?.role && typeof userProfile.role === "object" && "owner" in userProfile.role;

  const canUploadDetails = isInvoicer;
  const canUploadPdf = isInvoiceMaker || isOwner;

  const handleStatusChange = async (newStatus: Status) => {
    if (!invoice) return;

    try {
      await updateStatus.mutateAsync({
        id: invoice.id,
        status: newStatus,
      });
      toast.success("Status updated successfully");
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!commentText.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }

    try {
      await addComment.mutateAsync({
        invoiceId: id,
        text: commentText.trim(),
      });
      setCommentText("");
      toast.success("Comment added");
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error("Failed to add comment");
    }
  };

  const handleEditClick = () => {
    navigate({ to: `/invoices/${invoiceId}/edit` });
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteInvoice.mutateAsync(id);
      toast.success("Invoice deleted successfully");
      navigate({ to: "/" });
    } catch (error) {
      console.error("Error deleting invoice:", error);
      toast.error("Failed to delete invoice");
    }
  };

  if (invoiceLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="max-w-6xl mx-auto">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">Invoice not found</p>
            <Button className="mt-4" onClick={() => navigate({ to: "/" })}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate({ to: "/" })}
          className="shrink-0 mt-1"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-4xl font-bold tracking-tight">Invoice Details</h1>
          <p className="text-muted-foreground mt-1">
            Created {formatDate(invoice.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={invoice.status} className="mt-2" />
          <Button
            variant="outline"
            size="icon"
            onClick={handleEditClick}
            className="mt-2"
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleDeleteClick}
            className="mt-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Invoice Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Invoice Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-muted-foreground flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Client Name
                  </Label>
                  <p className="text-lg font-semibold">{invoice.clientName}</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-muted-foreground flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Client Email
                  </Label>
                  <p className="text-lg">{invoice.clientEmail}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Description</Label>
                <p className="text-base leading-relaxed whitespace-pre-wrap">
                  {invoice.description}
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-muted-foreground flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Amount
                  </Label>
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(invoice.amount)}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Due Date
                  </Label>
                  <p className="text-lg font-semibold">{formatDate(invoice.dueDate)}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="status">Change Status</Label>
                <Select
                  value={typeof invoice.status === "string" ? invoice.status : Object.keys(invoice.status)[0]}
                  onValueChange={(value) => handleStatusChange(value as Status)}
                  disabled={updateStatus.isPending}
                >
                  <SelectTrigger id="status" className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_STATUSES.map((status) => {
                      const statusKey = typeof status === "string" ? status : Object.keys(status)[0];
                      return (
                        <SelectItem key={statusKey} value={statusKey}>
                          {STATUS_LABELS[statusKey]}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Activity Log */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Activity Log
              </CardTitle>
            </CardHeader>
            <CardContent>
              {invoice.activityLog.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No activity yet</p>
              ) : (
                <div className="space-y-3">
                  {invoice.activityLog.map((entry, index) => (
                    <div
                      key={index}
                      className="flex gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                      <p className="text-sm leading-relaxed flex-1">{entry}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Comments Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Comments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="space-y-3">
                <Textarea
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
                <div className="flex justify-end">
                  <Button type="submit" disabled={addComment.isPending || !commentText.trim()}>
                    {addComment.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Post Comment
                      </>
                    )}
                  </Button>
                </div>
              </form>

              <Separator />

              {/* Comments List */}
              {commentsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : comments && comments.length > 0 ? (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div
                      key={comment.timestamp.toString()}
                      className="p-4 rounded-lg bg-card border"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold">{comment.userName}</p>
                          <p className="text-xs text-muted-foreground">{comment.userEmail}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(comment.timestamp)}
                        </p>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap mt-2">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No comments yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - File Uploads */}
        <div className="space-y-6">
          {/* Invoice Details Upload */}
          {canUploadDetails && (
            <DetailsFileUpload
              invoiceId={invoice.id}
              currentFileId={invoice.detailsFileId}
            />
          )}

          {/* Invoice PDF Upload */}
          {canUploadPdf && (
            <PdfFileUpload
              invoiceId={invoice.id}
              currentPdfId={invoice.currentPdfId}
              pdfVersionIds={invoice.pdfVersionIds}
            />
          )}

          {/* Thread PDF Upload - Available to ALL users */}
          <ThreadPdfUpload invoiceId={invoice.id} />

          {/* Show info if user can't upload */}
          {!canUploadDetails && !canUploadPdf && (
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground text-center">
                  You don't have permission to upload invoice details or PDF files.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Invoice</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this invoice? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
