import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index, {
  AthkarPage,
  DuaaPage,
  FavoritesPage,
  HijriCalendarPage,
  NasheedPage,
  NotificationsPage,
  QiblaPage,
  QuranIndex,
  SettingsPage,
  SurahPage,
  TasbeehPage,
} from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/quran" element={<QuranIndex />} />
          <Route path="/quran/:number" element={<SurahPage />} />
          <Route path="/athkar/:type" element={<AthkarPage />} />
          <Route path="/calendar" element={<HijriCalendarPage />} />
          <Route path="/qibla" element={<QiblaPage />} />
          <Route path="/tasbeeh" element={<TasbeehPage />} />
          <Route path="/duaa" element={<DuaaPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/nasheed" element={<NasheedPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
