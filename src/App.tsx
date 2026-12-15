import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import Index from "./pages/Index";

const NotFound = lazy(() => import("./pages/NotFound"));
const DocsLayout = lazy(() => import("./components/docs/DocsLayout"));
const Introduction = lazy(() => import("./pages/docs/Introduction"));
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
    document.title = home ? "Serenity — Go linter with safe auto-fixes and code diagnostics"
      : page === "/docs" ? "Serenity documentation — Go lint rules, CLI and configuration" : "Serenity";
    document.querySelector('meta[name="robots"]')?.setAttribute("content",
      home || page === "/docs" ? "index,follow,max-image-preview:large" : "noindex");
  }, [pathname]);
  return null;
}

const App = () => (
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
          <Route path="/docs" element={<DocsLayout />}>
            <Route index element={<Introduction />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;