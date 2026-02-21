# Invoice Workflow Manager

## Current State

The invoice workflow system has:
- User authentication with role-based access (Invoicer, Invoice Maker, Owner)
- Invoice creation, editing, and deletion
- Status management with 8 workflow states
- File upload system for invoice details (multiple formats) and invoice PDFs
- Thread PDF upload feature allowing all users to share PDFs in invoice threads
- Comments system for team collaboration
- Activity logging for audit trail
- Currency display in INR (₹)

Thread PDFs are currently displayed in the ThreadPdfUpload component showing uploader name, timestamp, and file ID, but there is no download functionality.

## Requested Changes (Diff)

### Add
- Download button for each thread PDF in the list
- Download functionality using the `getFileDownloadUrl` backend method
- Visual indication (download icon) to make download action clear

### Modify
- ThreadPdfUpload component to include download buttons for each PDF entry
- Update the PDF list item UI to show a download action button

### Remove
- N/A

## Implementation Plan

1. **Update ThreadPdfUpload Component**:
   - Add a download button to each thread PDF entry in the list
   - Implement download handler that calls `getFileDownloadUrl(fileId)` from backend
   - Use the returned URL to trigger browser download
   - Add loading/error states for download action
   - Use Download icon from lucide-react for visual clarity

2. **Backend Integration**:
   - Use existing `getFileDownloadUrl(fileId: string): Promise<string>` method
   - Handle download URL retrieval and browser navigation

## UX Notes

- Each thread PDF in the list should have a download icon/button
- Download should work seamlessly by opening the file in a new tab or triggering direct download
- Show loading state while fetching download URL
- Show error toast if download fails
- Make it clear which PDF is being downloaded
