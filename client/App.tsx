import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import SiteFrame from "@/components/SiteFrame";
import ErrorBoundary from "@/components/ErrorBoundary";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import About from "./pages/About";
import Audit from "./pages/Audit";
import ForParents from "./pages/ForParents";
import Index from "./pages/Index";
import Mission from "./pages/Mission";
import OpenSource from "./pages/OpenSource";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Schools from "./pages/Schools";
import Join from "./pages/Join";
import Learn from "./pages/Learn";
import Onboarding from "./pages/Onboarding";
import Parents from "./pages/Parents";
import Share from "./pages/Share";
import Teach from "./pages/Teach";
import TeachPrint from "./pages/TeachPrint";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();
const Msimbo = lazy(() => import("./pages/Msimbo"));
const Gamepad = lazy(() => import("./pages/Gamepad"));

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ErrorBoundary>
        <Routes>
          {/* Mobile Full-Screen Gamepad Remote */}
          <Route
            path="/gamepad/:roomSlug"
            element={
              <Suspense fallback={<div className="min-h-screen bg-[#07130f] p-6 text-cream">Loading Gamepad...</div>}>
                <Gamepad />
              </Suspense>
            }
          />
          <Route
            path="/gamepad"
            element={
              <Suspense fallback={<div className="min-h-screen bg-[#07130f] p-6 text-cream">Loading Gamepad...</div>}>
                <Gamepad />
              </Suspense>
            }
          />

          <Route element={<SiteFrame />}>
            <Route path="/" element={<Index />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/msimbo" element={<Suspense fallback={<div className="grid min-h-[50vh] place-items-center bg-cream px-6 text-center text-sm font-black text-forest">Loading the Msimbo world…</div>}><Msimbo /></Suspense>} />
            <Route path="/audit" element={<Audit />} />
            <Route path="/join" element={<Join />} />
            <Route path="/join/:code" element={<Join />} />
            <Route path="/teach" element={<Teach />} />
            <Route path="/teach/print" element={<TeachPrint />} />
            <Route path="/parents" element={<Parents />} />
            <Route path="/for-parents" element={<ForParents />} />
            <Route path="/schools" element={<Schools />} />
            <Route path="/open-source" element={<OpenSource />} />
            <Route path="/mission" element={<Mission />} />
            <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
            <Route path="/share/:token" element={<Share />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        </ErrorBoundary>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
