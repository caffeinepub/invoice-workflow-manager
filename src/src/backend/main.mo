import Time "mo:core/Time";
import Map "mo:core/Map";
import Text "mo:core/Text";
import List "mo:core/List";
import Int "mo:core/Int";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";

import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";


import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

// Only necessary if you change anything in the persistent state of the canister.


actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public type Status = {
    #invoiceToBeMade;
    #detailsUploaded;
    #invoiceBeingMade;
    #invoiceUploaded;
    #needsCorrection;
    #onHold;
    #sentToClient;
    #paid;
  };

  public type UserRole = {
    #invoicer;
    #invoiceMaker;
    #owner;
  };

  public type User = {
    id : Principal;
    name : Text;
    email : Text;
    role : UserRole;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    role : UserRole;
  };

  public type ThreadPdf = {
    fileId : Text;
    uploader : Principal;
    uploadedAt : Time.Time;
    uploaderName : Text;
  };

  public type Invoice = {
    id : Nat;
    clientName : Text;
    clientEmail : Text;
    description : Text;
    amount : Int;
    dueDate : Time.Time;
    status : Status;
    detailsFileId : ?Text;
    currentPdfId : ?Text;
    pdfVersionIds : [Text];
    createdBy : Principal;
    createdAt : Time.Time;
    lastUpdated : Time.Time;
    activityLog : [Text];
    threadPdfs : [ThreadPdf];
  };

  public type Comment = {
    invoiceId : Nat;
    userId : Principal;
    text : Text;
    timestamp : Time.Time;
    userName : Text;
    userEmail : Text;
  };

  var nextInvoiceId = 1;

  let invoices = Map.empty<Nat, Invoice>();
  let comments = Map.empty<Nat, List.List<Comment>>();
  let files = Map.empty<Text, Storage.ExternalBlob>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management functions required by frontend
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public type FileType = {
    #pdf;
    #doc;
    #docx;
    #xls;
    #xlsx;
  };

  // Create invoice
  public shared ({ caller }) func createInvoice(clientName : Text, clientEmail : Text, description : Text, amount : Int, dueDate : Time.Time) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be authenticated to create an invoice");
    };

    if (amount <= 0) {
      Runtime.trap("Amount must be greater than 0");
    };

    let invoice : Invoice = {
      id = nextInvoiceId;
      clientName;
      clientEmail;
      description;
      amount;
      dueDate;
      status = #invoiceToBeMade;
      detailsFileId = null;
      currentPdfId = null;
      pdfVersionIds = [];
      createdBy = caller;
      createdAt = Time.now();
      lastUpdated = Time.now();
      activityLog = ["Invoice created"];
      threadPdfs = [];
    };

    invoices.add(nextInvoiceId, invoice);
    let currentId = nextInvoiceId;
    nextInvoiceId += 1;
    currentId;
  };

  // Update invoice details (excluding status and files)
  public shared ({ caller }) func updateInvoice(id : Nat, clientName : Text, clientEmail : Text, description : Text, amount : Int, dueDate : Time.Time) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be authenticated to update invoice");
    };

    if (amount <= 0) {
      Runtime.trap("Amount must be greater than 0");
    };

    let invoice = switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?existingInvoice) { existingInvoice };
    };

    let userProfile = switch (userProfiles.get(caller)) {
      case (null) {
        { name = "Unknown User"; email = "unknown@example.com"; role = #invoicer };
      };
      case (?profile) { profile };
    };

    let updatedActivityLog = invoice.activityLog.concat(
      ["Invoice edited by " # userProfile.name # " on " # Time.now().toText()],
    );

    let updatedInvoice : Invoice = {
      invoice with
      clientName;
      clientEmail;
      description;
      amount;
      dueDate;
      lastUpdated = Time.now();
      activityLog = updatedActivityLog;
    };

    invoices.add(id, updatedInvoice);
  };

  // Delete invoice and associated comments
  public shared ({ caller }) func deleteInvoice(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be authenticated to delete invoice");
    };

    switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?_) {
        invoices.remove(id);
        comments.remove(id);
      };
    };
  };

  // Fetch all invoices
  public query ({ caller }) func getAllInvoices() : async [Invoice] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };
    invoices.values().toArray();
  };

  // Fetch specific invoice by ID
  public query ({ caller }) func getInvoice(id : Nat) : async Invoice {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };
    switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?invoice) { invoice };
    };
  };

  // Update invoice status
  public shared ({ caller }) func updateInvoiceStatus(id : Nat, newStatus : Status) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can change invoice status");
    };

    let invoice = switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?existingInvoice) { existingInvoice };
    };

    let statusText = switch (newStatus) {
      case (#invoiceToBeMade) { "Invoice to be made" };
      case (#detailsUploaded) { "Details uploaded" };
      case (#invoiceBeingMade) { "Invoice being made" };
      case (#invoiceUploaded) { "Invoice uploaded" };
      case (#needsCorrection) { "Needs correction" };
      case (#onHold) { "On hold" };
      case (#sentToClient) { "Sent to client" };
      case (#paid) { "Paid" };
    };

    let updatedActivityLog = invoice.activityLog.concat(["Status changed to " # statusText]);

    let updatedInvoice : Invoice = {
      invoice with
      status = newStatus;
      lastUpdated = Time.now();
      activityLog = updatedActivityLog;
    };

    invoices.add(id, updatedInvoice);
  };

  // Upload invoice details file
  public shared ({ caller }) func uploadInvoiceDetails(invoiceId : Nat, fileId : Text, fileType : FileType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload invoice details");
    };

    switch (invoices.get(invoiceId)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?existingInvoice) {
        let updatedActivityLog = existingInvoice.activityLog.concat(["Invoice details uploaded"]);

        let updatedInvoice : Invoice = {
          existingInvoice with
          detailsFileId = ?fileId;
          status = #detailsUploaded;
          lastUpdated = Time.now();
          activityLog = updatedActivityLog;
        };

        invoices.add(invoiceId, updatedInvoice);
      };
    };
  };

  // Upload invoice PDF
  public shared ({ caller }) func uploadInvoicePdf(invoiceId : Nat, fileId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload invoice PDFs");
    };

    switch (invoices.get(invoiceId)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?existingInvoice) {
        let updatedPdfVersions = switch (existingInvoice.currentPdfId) {
          case (null) { existingInvoice.pdfVersionIds };
          case (?currentId) {
            existingInvoice.pdfVersionIds.concat([currentId]);
          };
        };

        let updatedActivityLog = existingInvoice.activityLog.concat(["Invoice PDF uploaded"]);

        let updatedInvoice : Invoice = {
          existingInvoice with
          currentPdfId = ?fileId;
          pdfVersionIds = updatedPdfVersions;
          status = #invoiceUploaded;
          lastUpdated = Time.now();
          activityLog = updatedActivityLog;
        };

        invoices.add(invoiceId, updatedInvoice);
      };
    };
  };

  // Get file download URL
  public query ({ caller }) func getFileDownloadUrl(fileId : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can download files");
    };

    switch (files.get(fileId)) {
      case (null) { Runtime.trap("File not found") };
      case (?_) {
        // In a full implementation, this would generate a proper download URL.
        // Here, we just return the file ID.
        fileId;
      };
    };
  };

  // Add comment to invoice
  public shared ({ caller }) func addComment(invoiceId : Nat, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };

    ignore switch (invoices.get(invoiceId)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?_) { };
    };

    // Get user profile for comment metadata
    let userProfile = switch (userProfiles.get(caller)) {
      case (null) {
        // Default values if profile not found
        { name = "Unknown User"; email = "unknown@example.com"; role = #invoicer };
      };
      case (?profile) { profile };
    };

    let comment : Comment = {
      invoiceId;
      userId = caller;
      text;
      timestamp = Time.now();
      userName = userProfile.name;
      userEmail = userProfile.email;
    };

    let existingComments = switch (comments.get(invoiceId)) {
      case (null) { List.empty<Comment>() };
      case (?commentsList) { commentsList };
    };

    existingComments.add(comment);

    comments.add(invoiceId, existingComments);
  };

  // Get comments for specific invoice
  public query ({ caller }) func getCommentsForInvoice(invoiceId : Nat) : async [Comment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view comments");
    };

    switch (comments.get(invoiceId)) {
      case (null) { [] };
      case (?commentsList) { commentsList.toArray() };
    };
  };

  // New get thread pdfs function
  public query ({ caller }) func getThreadPdfs(invoiceId : Nat) : async [ThreadPdf] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view thread PDFs");
    };
    switch (invoices.get(invoiceId)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?invoice) { invoice.threadPdfs };
    };
  };

  // New upload thread pdf function
  public shared ({ caller }) func uploadThreadPdf(invoiceId : Nat, fileId : Text, uploaderName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload thread PDFs");
    };

    switch (invoices.get(invoiceId)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?existingInvoice) {
        let newThreadPdf : ThreadPdf = {
          fileId;
          uploader = caller;
          uploadedAt = Time.now();
          uploaderName;
        };

        let updatedActivityLog = existingInvoice.activityLog.concat(
          ["PDF uploaded to thread by " # uploaderName],
        );

        let updatedInvoice : Invoice = {
          existingInvoice with
          threadPdfs = existingInvoice.threadPdfs.concat([newThreadPdf]);
          lastUpdated = Time.now();
          activityLog = updatedActivityLog;
        };

        invoices.add(invoiceId, updatedInvoice);
      };
    };
  };
};
