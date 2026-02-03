import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Header } from "@/components/Header";
import Index from "./pages/Index";
import AddAlgorithm from "./pages/AddAlgorithm";
import Library from "./pages/Library";
import Practice from "./pages/Practice";
import Analysis from "./pages/Analysis";
import Progress from "./pages/Progress";
import DailyPractice from "./pages/DailyPractice";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen bg-background">
            <Header />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/daily" element={<DailyPractice />} />
              <Route path="/add" element={<AddAlgorithm />} />
              <Route path="/edit/:id" element={<AddAlgorithm />} />
              <Route path="/library" element={<Library />} />
              <Route path="/practice/:id" element={<Practice />} />
              <Route path="/analysis/:sessionId" element={<Analysis />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
