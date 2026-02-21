# Invoice Workflow Manager

## Current State

The invoice workflow system has a thread PDF upload feature that allows users to upload PDF files to invoice threads. When a PDF is uploaded, it's stored using the blob storage system and a `fileId` is saved to the database.

Currently, the download functionality is broken:
- The backend's `getFileDownloadUrl` function returns only the `fileId` instead of a complete download URL
- The frontend tries to use this `fileId` as a URL and open it in a new tab, which fails
- Users see a "Failed to download PDF" error when clicking the download button

## Requested Changes (Diff)

### Add
- N/A

### Modify
- Update `ThreadPdfUpload.tsx` to construct proper blob storage URLs from the `fileId` using the ExternalBlob system
- Change download method to use `ExternalBlob.fromURL()` to get the proper HTTP URL
- Replace `window.open()` with proper file download that saves the file to the user's device with a descriptive filename

### Remove
- Remove the call to `actor.getFileDownloadUrl()` since it's not providing the proper URL

## Implementation Plan

1. Update `ThreadPdfUpload.tsx`:
   - Remove the `actor.getFileDownloadUrl()` call
   - Use the blob storage URL pattern directly from the `fileId`
   - Construct the proper download URL using `ExternalBlob.fromURL()`
   - Create a proper download flow that triggers a file download instead of opening in new tab
   - Generate a descriptive filename including uploader name and timestamp

2. Ensure proper error handling for download failures

## UX Notes

- Users will be able to click the download button on any thread PDF
- The file will be downloaded to their device with a descriptive filename like "invoice-pdf-[uploadername]-[timestamp].pdf"
- A loading spinner will show while the download is being prepared
- Success toast will show when download starts
- Error toast will show if download fails
