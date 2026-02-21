import { useState, useEffect } from "react";
import { useParams, useNavigate } from "@tanstack/react-router";
import { useGetInvoice, useUpdateInvoice } from "@/hooks/useQueries";
import { dollarsToCents, dateToTimestamp, centsToDisplayDollars } from "@/utils/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function EditInvoicePage() {
  const { invoiceId } = useParams({ strict: false }) as { invoiceId: string };
  const navigate = useNavigate();
  const id = BigInt(invoiceId);

  const { data: invoice, isLoading: invoiceLoading } = useGetInvoice(id);
  const updateInvoice = useUpdateInvoice();

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");

  // Pre-populate form when invoice loads
  useEffect(() => {
    if (invoice) {
      setClientName(invoice.clientName);
      setClientEmail(invoice.clientEmail);
      setDescription(invoice.description);
      setAmount(centsToDisplayDollars(invoice.amount));
      
      // Convert timestamp to date string for input
      const date = new Date(Number(invoice.dueDate / 1000000n));
      const dateString = date.toISOString().split("T")[0];
      setDueDate(dateString);
    }
  }, [invoice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!clientName.trim()) {
      toast.error("Client name is required");
      return;
    }

    if (!clientEmail.trim() || !clientEmail.includes("@")) {
      toast.error("Valid email address is required");
      return;
    }

    if (!description.trim()) {
      toast.error("Description is required");
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error("Valid amount is required");
      return;
    }

    if (!dueDate) {
      toast.error("Due date is required");
      return;
    }

    const dueDateObj = new Date(dueDate);
    if (dueDateObj < new Date()) {
      toast.error("Due date must be in the future");
      return;
    }

    try {
      await updateInvoice.mutateAsync({
        id,
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        description: description.trim(),
        amount: dollarsToCents(amountNum),
        dueDate: dateToTimestamp(dueDateObj),
      });

      toast.success("Invoice updated successfully");
      navigate({ to: `/invoice/${invoiceId}` });
    } catch (error) {
      console.error("Error updating invoice:", error);
      toast.error("Failed to update invoice");
    }
  };

  if (invoiceLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-10 w-64" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-11 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="max-w-3xl mx-auto">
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
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate({ to: `/invoice/${invoiceId}` })}
          className="shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Edit Invoice</h1>
          <p className="text-muted-foreground mt-1">Update invoice information</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Invoice Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="clientName">
                  Client Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="clientName"
                  type="text"
                  placeholder="Acme Corporation"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clientEmail">
                  Client Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="clientEmail"
                  type="email"
                  placeholder="billing@acme.com"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  required
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Describe the services or products..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="amount">
                  Amount (USD) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="1000.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate">
                  Due Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="h-11"
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: `/invoice/${invoiceId}` })}
                disabled={updateInvoice.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateInvoice.isPending} className="min-w-32">
                {updateInvoice.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Invoice"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
