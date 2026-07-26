import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";

// Public pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import ContactPage from "./pages/ContactPage";
import FundraisersPage from "./pages/FundraisersPage";
import NotFound from "./pages/NotFound";
import AdminLoginPage from "./pages/AdminLoginPage";

// Volunteer pages (protected)
import UploadPage from "./pages/UploadPage";
import DashboardPage from "./pages/DashboardPage";
import UploadHistory from "./pages/UploadHistory";
import AssignedVillages from "./pages/AssignedVillages";
import VillageDetails from "./pages/VillageDetails";

// Admin pages (protected + requireAdmin)
import AdminDashboard from "./pages/AdminDashboard";
import AddVLEPage from "./pages/VLERegister";
import AllocateMachinePage from "./pages/MachinePage";
import MachineMaintenance from "./pages/MachineMaintenance";
import ExportPage from "./pages/ExportPage";
import VillageProfile from "./pages/VillageProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              {/* Public */}
              <Route path="/" element={<HomePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/fundraisers" element={<FundraisersPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Volunteer protected */}
              <Route path="/upload" element={<ProtectedRoute><UploadPage /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/dashboard/:vleId" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/my-uploads" element={<ProtectedRoute><UploadHistory /></ProtectedRoute>} />
              <Route path="/assigned-villages" element={<ProtectedRoute><AssignedVillages /></ProtectedRoute>} />
              <Route path="/villages/:name" element={<ProtectedRoute><VillageDetails /></ProtectedRoute>} />

              {/* Admin protected */}
              <Route path="/admin/dashboard" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
              <Route path="/vle-register" element={<ProtectedRoute requireAdmin><AddVLEPage /></ProtectedRoute>} />
              <Route path="/machine-allocate" element={<ProtectedRoute requireAdmin><AllocateMachinePage /></ProtectedRoute>} />
              <Route path="/machine-maintenance" element={<ProtectedRoute requireAdmin><MachineMaintenance /></ProtectedRoute>} />
              <Route path="/export" element={<ProtectedRoute requireAdmin><ExportPage /></ProtectedRoute>} />
              <Route path="/village/:name" element={<ProtectedRoute requireAdmin><VillageProfile /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
