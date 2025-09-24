import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import { AdminLayout } from "./components/AdminLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import Dashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import News from "./pages/admin/News";
import Posts from "./pages/admin/Posts";
import Sessions from "./pages/admin/Sessions";
import Settings from "./pages/admin/Settings";
import Events from "./pages/admin/Events";
import Profile from "./pages/admin/Profile";
import Referrals from "./pages/admin/Referrals";
import ReferralDetails from "./pages/admin/ReferralDetails";
import CreatePost from "./pages/admin/CreatePost";
import EditPost from "./pages/admin/EditPost";
import CreateNews from "./pages/admin/CreateNews";
import EditNews from "./pages/admin/EditNews";
import CreateEvent from "./pages/admin/CreateEvent";
import EditEvent from "./pages/admin/EditEvent";
import EventDetail from "./pages/admin/EventDetail";
import MemberDetail from "./pages/admin/MemberDetail";
import EditMember from "./pages/admin/EditMember";
import NewsDetail from "./pages/admin/NewsDetail";
import PostDetail from "./pages/admin/PostDetail";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute>
              <AdminLayout><Dashboard /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute>
              <AdminLayout><Users /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/news" element={
            <ProtectedRoute>
              <AdminLayout><News /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/posts" element={
            <ProtectedRoute>
              <AdminLayout><Posts /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/sessions" element={
            <ProtectedRoute>
              <AdminLayout><Sessions /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/settings" element={
            <ProtectedRoute>
              <AdminLayout><Settings /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/events" element={
            <ProtectedRoute>
              <AdminLayout><Events /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/profile" element={
            <ProtectedRoute>
              <AdminLayout><Profile /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/referrals" element={
            <ProtectedRoute>
              <AdminLayout><Referrals /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/referrals/:userId" element={
            <ProtectedRoute>
              <AdminLayout><ReferralDetails /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/posts/create" element={
            <ProtectedRoute>
              <AdminLayout><CreatePost /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/posts/edit/:postId" element={
            <ProtectedRoute>
              <AdminLayout><EditPost /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/news/create" element={
            <ProtectedRoute>
              <AdminLayout><CreateNews /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/news/edit/:newsId" element={
            <ProtectedRoute>
              <AdminLayout><EditNews /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/events/create" element={
            <ProtectedRoute>
              <AdminLayout><CreateEvent /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/events/edit/:id" element={
            <ProtectedRoute>
              <AdminLayout><EditEvent /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/events/:id" element={
            <ProtectedRoute>
              <AdminLayout><EventDetail /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users/:id" element={
            <ProtectedRoute>
              <AdminLayout><MemberDetail /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users/edit/:id" element={
            <ProtectedRoute>
              <AdminLayout><EditMember /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/news/:id" element={
            <ProtectedRoute>
              <AdminLayout><NewsDetail /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/posts/:id" element={
            <ProtectedRoute>
              <AdminLayout><PostDetail /></AdminLayout>
            </ProtectedRoute>
          } />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
