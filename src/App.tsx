import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ProfileProvider, useProfile } from "@/contexts/ProfileContext";
import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import ProfileGuard from "@/components/ProfileGuard";
import RequireAuth from "@/components/RequireAuth";
import Auth from "@/pages/Auth";
import Register from "@/pages/Register";
import AuthCallback from "@/pages/AuthCallback";
import ForgotPassword from "@/pages/ForgotPassword";
import LandingPage from "@/pages/LandingPage";
import Marketplace from "@/pages/Marketplace";
import MaterialDetail from "@/pages/MaterialDetail";
import MyInquiries from "@/pages/MyInquiries";
import Orders from "@/pages/Orders";
import Categories from "@/pages/Categories";
import InquiryReceipt from "@/pages/InquiryReceipt";
import DealerDashboard from "@/pages/DealerDashboard";
import DealerMaterials from "@/pages/DealerMaterials";
import MaterialEditor from "@/pages/MaterialEditor";
import ProfilePage from "@/pages/ProfilePage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const RouteSkeleton = () => (
  <div className="min-h-screen bg-slate-50 px-4 py-6">
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
      <div className="h-24 animate-pulse rounded-xl bg-slate-200" />
      <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
    </div>
  </div>
);

// Sends signed-in users to the right dashboard, and dealers without a shop profile to setup
const DashboardRedirect = () => {
  const { isAuthenticated, user } = useAuth();
  const { isProfileComplete, isLoading } = useProfile();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (isLoading) {
    return <RouteSkeleton />;
  }

  if (user.role === "dealer" && !isProfileComplete) {
    return <Navigate to="/dealer/profile" replace />;
  }

  return <Navigate to={user.role === "dealer" ? "/dealer" : "/marketplace"} replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<Auth />} />
    <Route path="/register" element={<Register />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/auth/callback" element={<AuthCallback />} />

    {/* Legacy entry points kept working */}
    <Route path="/auth" element={<Navigate to="/login" replace />} />
    <Route path="/profile-setup" element={<Navigate to="/dealer/profile" replace />} />
    <Route path="/dashboard" element={<DashboardRedirect />} />

    <Route element={<AppLayout />}>
      <Route
        path="/marketplace"
        element={
          <ProtectedRoute allowedRole="contractor">
            <Marketplace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/categories"
        element={
          <RequireAuth>
            <Categories />
          </RequireAuth>
        }
      />
      <Route
        path="/materials/:id"
        element={
          <RequireAuth>
            <MaterialDetail />
          </RequireAuth>
        }
      />
      <Route
        path="/inquiries"
        element={
          <RequireAuth>
            <MyInquiries />
          </RequireAuth>
        }
      />
      <Route
        path="/orders"
        element={
          <RequireAuth>
            <Orders />
          </RequireAuth>
        }
      />
      <Route
        path="/inquiries/:id"
        element={
          <RequireAuth>
            <InquiryReceipt />
          </RequireAuth>
        }
      />

      <Route
        path="/dealer"
        element={
          <ProtectedRoute allowedRole="dealer">
            <ProfileGuard>
              <DealerDashboard />
            </ProfileGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/materials"
        element={
          <ProtectedRoute allowedRole="dealer">
            <ProfileGuard>
              <DealerMaterials />
            </ProfileGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/materials/new"
        element={
          <ProtectedRoute allowedRole="dealer">
            <ProfileGuard>
              <MaterialEditor />
            </ProfileGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/materials/:id/edit"
        element={
          <ProtectedRoute allowedRole="dealer">
            <ProfileGuard>
              <MaterialEditor />
            </ProfileGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/profile"
        element={
          <ProtectedRoute allowedRole="dealer">
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      <Route path="/contractor" element={<Navigate to="/marketplace" replace />} />
      <Route
        path="/contractor/profile"
        element={
          <ProtectedRoute allowedRole="contractor">
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route path="/settings" element={<Navigate to="/dealer/profile" replace />} />
    </Route>

    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <AuthProvider>
          <ProfileProvider>
            <AppRoutes />
          </ProfileProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
