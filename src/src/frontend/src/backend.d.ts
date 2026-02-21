import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Invoice {
    id: bigint;
    status: Status;
    currentPdfId?: string;
    clientName: string;
    threadPdfs: Array<ThreadPdf>;
    createdAt: Time;
    createdBy: Principal;
    clientEmail: string;
    lastUpdated: Time;
    dueDate: Time;
    description: string;
    activityLog: Array<string>;
    detailsFileId?: string;
    pdfVersionIds: Array<string>;
    amount: bigint;
}
export type Time = bigint;
export interface Comment {
    userName: string;
    userEmail: string;
    userId: Principal;
    text: string;
    invoiceId: bigint;
    timestamp: Time;
}
export interface ThreadPdf {
    uploaderName: string;
    fileId: string;
    uploader: Principal;
    uploadedAt: Time;
}
export interface UserProfile {
    name: string;
    role: UserRole;
    email: string;
}
export enum FileType {
    doc = "doc",
    pdf = "pdf",
    xls = "xls",
    docx = "docx",
    xlsx = "xlsx"
}
export enum Status {
    paid = "paid",
    needsCorrection = "needsCorrection",
    invoiceUploaded = "invoiceUploaded",
    invoiceToBeMade = "invoiceToBeMade",
    sentToClient = "sentToClient",
    detailsUploaded = "detailsUploaded",
    invoiceBeingMade = "invoiceBeingMade",
    onHold = "onHold"
}
export enum UserRole {
    owner = "owner",
    invoicer = "invoicer",
    invoiceMaker = "invoiceMaker"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(invoiceId: bigint, text: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    createInvoice(clientName: string, clientEmail: string, description: string, amount: bigint, dueDate: Time): Promise<bigint>;
    deleteInvoice(id: bigint): Promise<void>;
    getAllInvoices(): Promise<Array<Invoice>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getCommentsForInvoice(invoiceId: bigint): Promise<Array<Comment>>;
    getFileDownloadUrl(fileId: string): Promise<string>;
    getInvoice(id: bigint): Promise<Invoice>;
    getThreadPdfs(invoiceId: bigint): Promise<Array<ThreadPdf>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateInvoice(id: bigint, clientName: string, clientEmail: string, description: string, amount: bigint, dueDate: Time): Promise<void>;
    updateInvoiceStatus(id: bigint, newStatus: Status): Promise<void>;
    uploadInvoiceDetails(invoiceId: bigint, fileId: string, fileType: FileType): Promise<void>;
    uploadInvoicePdf(invoiceId: bigint, fileId: string): Promise<void>;
    uploadThreadPdf(invoiceId: bigint, fileId: string, uploaderName: string): Promise<void>;
}
