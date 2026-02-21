import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type { UserProfile, Invoice, Comment, Status, FileType, ThreadPdf } from "../backend.d.ts";

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// Invoice Queries
export function useGetAllInvoices() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Invoice[]>({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllInvoices();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetInvoice(id: bigint | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Invoice | null>({
    queryKey: ["invoice", id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getInvoice(id);
    },
    enabled: !!actor && !actorFetching && id !== undefined,
  });
}

export function useCreateInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      clientName,
      clientEmail,
      description,
      amount,
      dueDate,
    }: {
      clientName: string;
      clientEmail: string;
      description: string;
      amount: bigint;
      dueDate: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createInvoice(clientName, clientEmail, description, amount, dueDate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useUpdateInvoiceStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: Status }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateInvoiceStatus(id, status);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice", variables.id.toString()] });
    },
  });
}

// File Operations
export function useUploadInvoiceDetails() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      fileId,
      fileType,
    }: {
      invoiceId: bigint;
      fileId: string;
      fileType: FileType;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.uploadInvoiceDetails(invoiceId, fileId, fileType);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["invoice", variables.invoiceId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useUploadInvoicePdf() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ invoiceId, fileId }: { invoiceId: bigint; fileId: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.uploadInvoicePdf(invoiceId, fileId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["invoice", variables.invoiceId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useGetFileDownloadUrl(fileId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<string | null>({
    queryKey: ["fileDownloadUrl", fileId],
    queryFn: async () => {
      if (!actor || !fileId) return null;
      return actor.getFileDownloadUrl(fileId);
    },
    enabled: !!actor && !actorFetching && !!fileId,
  });
}

// Comment Operations
export function useGetCommentsForInvoice(invoiceId: bigint | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Comment[]>({
    queryKey: ["comments", invoiceId?.toString()],
    queryFn: async () => {
      if (!actor || !invoiceId) return [];
      return actor.getCommentsForInvoice(invoiceId);
    },
    enabled: !!actor && !actorFetching && invoiceId !== undefined,
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ invoiceId, text }: { invoiceId: bigint; text: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addComment(invoiceId, text);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["comments", variables.invoiceId.toString()] });
    },
  });
}

export function useUpdateInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      clientName,
      clientEmail,
      description,
      amount,
      dueDate,
    }: {
      id: bigint;
      clientName: string;
      clientEmail: string;
      description: string;
      amount: bigint;
      dueDate: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateInvoice(id, clientName, clientEmail, description, amount, dueDate);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice", variables.id.toString()] });
    },
  });
}

export function useDeleteInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteInvoice(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

// Thread PDF Operations
export function useGetThreadPdfs(invoiceId: bigint | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ThreadPdf[]>({
    queryKey: ["threadPdfs", invoiceId?.toString()],
    queryFn: async () => {
      if (!actor || !invoiceId) return [];
      return actor.getThreadPdfs(invoiceId);
    },
    enabled: !!actor && !actorFetching && invoiceId !== undefined,
  });
}

export function useUploadThreadPdf() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      fileId,
      uploaderName,
    }: {
      invoiceId: bigint;
      fileId: string;
      uploaderName: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.uploadThreadPdf(invoiceId, fileId, uploaderName);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["threadPdfs", variables.invoiceId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["invoice", variables.invoiceId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}
