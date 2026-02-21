import { useQueryClient } from "@tanstack/react-query";
import { createRouter, createRoute, createRootRoute, RouterProvider } from "@tanstack/react-router";
import { ThemeProvider, useTheme } from "next-themes";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "@/hooks/useQueries";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Sun, Moon, LogOut, FileText } from "lucide-react";
import LoginPage from "@/pages/LoginPage";
import ProfileSetupPage from "@/pages/ProfileSetupPage";
import DashboardPage from "@/pages/DashboardPage";
import CreateInvoicePage from "@/pages/CreateInvoicePage";
import InvoiceDetailPage from "@/pages/InvoiceDetailPage";
import EditInvoicePage from "@/pages/EditInvoicePage";

function AppLayout({ children }: { children: React.ReactNode }) {
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();

  const { clear } = useInternetIdentity();
  
  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-xl">Invoice Manager</h1>
                {userProfile && (
                  <p className="text-xs text-muted-foreground">{userProfile.name}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="rounded-full"
              >
                {theme === "dark" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </Button>
              {identity && (
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 flex-1">
        {children}
      </main>

      <footer className="border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>
            © 2026. Built with love using{" "}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function AuthenticatedApp() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  if (isInitializing || (identity && profileLoading)) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!identity) {
    return <LoginPage />;
  }

  const showProfileSetup = identity && !profileLoading && isFetched && userProfile === null;
  if (showProfileSetup) {
    return <ProfileSetupPage />;
  }

  return (
    <AppLayout>
      <RouterProvider router={router} />
    </AppLayout>
  );
}

const rootRoute = createRootRoute();

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: DashboardPage,
});

const createInvoiceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/create-invoice",
  component: CreateInvoicePage,
});

const invoiceDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/invoice/$invoiceId",
  component: InvoiceDetailPage,
});

const editInvoiceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/invoices/$invoiceId/edit",
  component: EditInvoicePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  createInvoiceRoute,
  invoiceDetailRoute,
  editInvoiceRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <AuthenticatedApp />
      <Toaster position="top-right" />
    </ThemeProvider>
  );
}
