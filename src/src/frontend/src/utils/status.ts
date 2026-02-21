import type { Status } from "../backend.d.ts";

// Status enum values as string literals
export const StatusValues = {
  invoiceToBeMade: "invoiceToBeMade" as const,
  detailsUploaded: "detailsUploaded" as const,
  invoiceBeingMade: "invoiceBeingMade" as const,
  invoiceUploaded: "invoiceUploaded" as const,
  needsCorrection: "needsCorrection" as const,
  onHold: "onHold" as const,
  sentToClient: "sentToClient" as const,
  paid: "paid" as const,
};

export const STATUS_LABELS: Record<string, string> = {
  [StatusValues.invoiceToBeMade]: "Invoice to be made",
  [StatusValues.detailsUploaded]: "Details uploaded",
  [StatusValues.invoiceBeingMade]: "Invoice being made",
  [StatusValues.invoiceUploaded]: "Invoice uploaded",
  [StatusValues.needsCorrection]: "Needs correction",
  [StatusValues.onHold]: "On hold",
  [StatusValues.sentToClient]: "Sent to client",
  [StatusValues.paid]: "Paid",
};

export const STATUS_COLORS: Record<string, string> = {
  [StatusValues.invoiceToBeMade]: "bg-status-pending text-white",
  [StatusValues.detailsUploaded]: "bg-status-progress text-white",
  [StatusValues.invoiceBeingMade]: "bg-status-progress text-white",
  [StatusValues.invoiceUploaded]: "bg-status-progress text-white",
  [StatusValues.needsCorrection]: "bg-status-correction text-white",
  [StatusValues.onHold]: "bg-status-hold text-foreground",
  [StatusValues.sentToClient]: "bg-primary text-primary-foreground",
  [StatusValues.paid]: "bg-status-paid text-white",
};

export const ALL_STATUSES: Status[] = [
  StatusValues.invoiceToBeMade,
  StatusValues.detailsUploaded,
  StatusValues.invoiceBeingMade,
  StatusValues.invoiceUploaded,
  StatusValues.needsCorrection,
  StatusValues.onHold,
  StatusValues.sentToClient,
  StatusValues.paid,
] as Status[];
