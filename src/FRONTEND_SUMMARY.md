# Internal Invoice Workflow Management System - Frontend

## Overview
A complete internal invoice workflow management system built with React 19, TypeScript, and the Caffeine platform on the Internet Computer.

## Design System

### Visual Direction
- **Tone**: Professional utilitarian with editorial polish
- **Typography**:
  - Display: Fraunces (elegant serif for headings)
  - Body: Manrope (geometric humanist sans)
- **Color Palette**: Warm earth tones with status-driven semantic colors
  - Primary: Deep clay brown
  - Accent: Warm amber
  - Status colors: Green (paid), Red (correction), Blue (in-progress), Amber (hold)

## Features Implemented

### Authentication & Authorization
- ✅ Internet Identity integration
- ✅ Role-based access control (Invoicer, Invoice Maker, Owner)
- ✅ Profile setup on first login
- ✅ Persistent authentication state

### Pages

#### 1. Login Page (`LoginPage.tsx`)
- Clean authentication interface
- Internet Identity integration
- Professional branding

#### 2. Profile Setup Page (`ProfileSetupPage.tsx`)
- First-time user profile creation
- Name, email, and role selection
- Form validation

#### 3. Dashboard Page (`DashboardPage.tsx`)
- Table view of all invoices
- Columns: Client Name, Amount, Due Date, Status, Last Updated
- **Search**: Filter by client name
- **Filter**: Filter by status
- **Sorting**: Sortable columns (client, amount, date, status)
- **Role-based UI**: "Create Invoice" button visible only to Invoicers
- Click row to navigate to invoice details

#### 4. Create Invoice Page (`CreateInvoicePage.tsx`)
- Form for new invoice creation
- Fields: Client Name, Client Email, Description, Amount, Due Date
- Full validation
- Accessible only to Invoicer role

#### 5. Invoice Detail Page (`InvoiceDetailPage.tsx`)
- Complete invoice information display
- **Status Management**: Dropdown to change invoice status (all roles)
- **Activity Log**: Timeline of all invoice actions
- **Comments Section**: 
  - View all comments with user info and timestamps
  - Add new comments
  - Real-time updates
- **File Uploads**:
  - **Invoice Details Upload** (Invoicer only):
    - Accepts PDF, DOC, DOCX, XLS, XLSX
    - Progress indicator
    - File size validation (10MB max)
  - **Invoice PDF Upload** (Invoice Maker & Owner):
    - PDF only
    - Version history tracking
    - Previous versions displayed

### Components

#### StatusBadge (`StatusBadge.tsx`)
- Color-coded status badges
- Semantic colors for instant recognition

#### DetailsFileUpload (`DetailsFileUpload.tsx`)
- File upload for invoice details documents
- Multiple file type support
- Upload progress tracking
- File validation

#### PdfFileUpload (`PdfFileUpload.tsx`)
- PDF-specific upload component
- Version history display
- Previous PDF versions tracking

### Utilities

#### Format Utils (`utils/format.ts`)
- `formatCurrency()`: BigInt to USD formatting
- `formatDate()`: Timestamp to readable date
- `formatDateTime()`: Timestamp with time
- `getRelativeTime()`: "2h ago" style formatting
- `dateToTimestamp()`: Date to nanosecond timestamp
- `dollarsToCents()`: Dollars to BigInt cents

#### Status Utils (`utils/status.ts`)
- Status labels mapping
- Status color mappings
- All status values enum

### Hooks (`hooks/useQueries.ts`)
All backend operations wrapped in React Query:
- `useGetCallerUserProfile()`: Get current user profile
- `useSaveCallerUserProfile()`: Save user profile
- `useGetAllInvoices()`: Fetch all invoices
- `useGetInvoice(id)`: Fetch single invoice
- `useCreateInvoice()`: Create new invoice
- `useUpdateInvoiceStatus()`: Update invoice status
- `useUploadInvoiceDetails()`: Upload details document
- `useUploadInvoicePdf()`: Upload invoice PDF
- `useGetFileDownloadUrl()`: Get download URL for files
- `useGetCommentsForInvoice()`: Fetch invoice comments
- `useAddComment()`: Add new comment

## Technical Stack

- **React 19**: Latest React with concurrent features
- **TypeScript**: Full type safety
- **TanStack Router**: Type-safe routing
- **TanStack Query**: Server state management
- **shadcn/ui**: High-quality UI components
- **Tailwind CSS**: Utility-first styling with OKLCH colors
- **next-themes**: Dark mode support
- **Sonner**: Toast notifications
- **Lucide React**: Icons
- **Internet Computer**: Blockchain backend
- **Caffeine Platform**: Blob storage & authorization

## Role-Based Access Control

### Invoicer
- ✅ View all invoices
- ✅ Create new invoices
- ✅ Upload invoice details documents (PDF, DOC, DOCX, XLS, XLSX)
- ✅ Change invoice status
- ✅ Add comments

### Invoice Maker
- ✅ View all invoices
- ✅ Upload invoice PDFs
- ✅ Change invoice status
- ✅ Add comments

### Owner
- ✅ View all invoices
- ✅ Upload invoice PDFs
- ✅ Change invoice status
- ✅ Add comments

## Status Workflow

1. **Invoice to be made** (initial)
2. **Details uploaded** (after invoicer uploads documents)
3. **Invoice being made** (manual status change)
4. **Invoice uploaded** (after PDF upload)
5. **Needs correction** (manual status change)
6. **On hold** (manual status change)
7. **Sent to client** (manual status change - owner emails manually)
8. **Paid** (final status)

## File Management

### Blob Storage Integration
- Uses Caffeine blob-storage component
- Supports files beyond IC limits
- Browser-cached HTTP URL access
- Upload progress tracking
- Version history for PDFs

### Supported File Types
- **Invoice Details**: PDF, DOC, DOCX, XLS, XLSX
- **Invoice PDF**: PDF only
- **Max Size**: 10MB per file

## Design Highlights

### Always-On Baseline Applied
✅ **Typography**: Unique font pairing (Fraunces + Manrope)
✅ **Color System**: OKLCH-based warm professional palette
✅ **Token-Only Styling**: All colors via CSS variables
✅ **Motion**: Loading states with spinner animations
✅ **Spatial Composition**: Card-based layout with generous spacing
✅ **Responsive**: Mobile and desktop optimized
✅ **Dark Mode**: Full light/dark theme support
✅ **Quality States**: Loading skeletons, empty states, error handling

### Accessibility
- Semantic HTML throughout
- ARIA labels where needed
- Keyboard navigation support
- Focus visible states
- Proper form labels and validation
- Color contrast AA+ compliant

## Performance
- React Query caching and deduplication
- Optimistic UI updates
- Parallel data fetching where possible
- Lazy loading of route components
- Efficient re-renders with proper React patterns

## Validation Complete
✅ TypeScript check passed
✅ ESLint passed
✅ Build completed successfully
✅ All pages implemented
✅ All features wired
✅ No dead routes
✅ Navigation fully functional

## Footer
© 2026. Built with love using [caffeine.ai](https://caffeine.ai)
