import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const Login = lazy(() => import("./pages/Login"));
const Admin = lazy(() => import("./pages/Admin"));

const queryClient = new QueryClient();

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-background">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = pathname.replace(/\/$/, "") || "/";
    const home = page === "/";
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(canonical.href).origin + page;
    const docs = page === "/docs" || page.startsWith("/docs/");
    if (home) document.querySelector('meta[name="description"]')?.setAttribute("content",
      "Lint Go code for deferred calls in loops, unwrapped errors and API issues. Preview safe fixes, configure rules and run Serenity locally or in CI.");
    if (!docs) document.title = home ? "Serenity — Go linter with safe auto-fixes and code diagnostics" : "Serenity";
    document.querySelector('meta[name="robots"]')?.setAttribute("content",
      home || docs ? "index,follow,max-image-preview:large" : "noindex");
  }, [pathname]);
  return null;
}

const App = ({ Docs }: { Docs: React.ComponentType }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <PageMetadata />
      <Toaster />
      <Sonner />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/docs/*" element={<Docs />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
