import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { MainLayout } from "./components/layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import Residences from "./pages/Residences";
import Reservations from "./pages/Reservations";
import Finances from "./pages/Finances";
import Clients from "./pages/Clients";
import Partenaires from "./pages/Partenaires";
import Parametres from "./pages/Parametres";
import HistoriqueBons from "./pages/HistoriqueBons";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider delayDuration={30}>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route path="/" element={<Dashboard />} />
              <Route path="/residences" element={<Residences />} />
              <Route path="/reservations" element={<Reservations />} />
              <Route path="/finances" element={<Finances />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/partenaires" element={<Partenaires />} />
              <Route path="/parametres" element={<Parametres />} />
              <Route path="/historique-bons" element={<HistoriqueBons />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
