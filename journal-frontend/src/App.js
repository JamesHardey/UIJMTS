import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Auth Components
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// Public Components
import PublicHome from './pages/public/PublicHome';
import PublicArchive from './pages/public/PublicArchive';
import PublicArticleDetail from './pages/public/PublicArticleDetail';

// Protected Components
import Dashboard from './pages/dashboard/Dashboard';
import AuthorDashboard from './pages/author/AuthorDashboard';
import AuthorProfile from './pages/author/AuthorProfile';
import ManuscriptSubmission from './pages/author/ManuscriptSubmission';
import ManuscriptList from './pages/author/ManuscriptList';
import ManuscriptDetail from './pages/manuscripts/ManuscriptDetail';
import ReviewerDashboard from './pages/reviewer/ReviewerDashboard';
import ReviewerInvitations from './pages/reviewer/ReviewerInvitations';
import ReviewForm from './pages/reviewer/ReviewForm';
import EditorQueue from './pages/editor/EditorQueue';
import EditorManuscriptDetail from './pages/editor/EditorManuscriptDetail';
import AdminPanel from './pages/admin/AdminPanel';
import UserManagement from './pages/admin/UserManagement';
import JournalManagement from './pages/admin/JournalManagement';

// Layout Components
import PublicLayout from './components/layout/PublicLayout';
import AuthenticatedLayout from './components/layout/AuthenticatedLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Hooks
import { useAuthStore } from './store/authStore';

function App() {
  const { user, isLoading, initializeAuth } = useAuthStore();

  useEffect(() => {
    // Initialize authentication on app start
    initializeAuth();
  }, [initializeAuth]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/public" element={<PublicLayout />}>
            <Route index element={<PublicHome />} />
            <Route path="archive" element={<PublicArchive />} />
            <Route path="article/:id" element={<PublicArticleDetail />} />
          </Route>

          {/* Auth Routes */}
          <Route path="/auth/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
          <Route path="/auth/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
          <Route path="/auth/forgot-password" element={user ? <Navigate to="/dashboard" /> : <ForgotPassword />} />

          {/* Protected Routes */}
          <Route path="/" element={<ProtectedRoute><AuthenticatedLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            
            {/* Author-specific routes */}
            <Route path="author/dashboard" element={<ProtectedRoute requiredRole="author"><AuthorDashboard /></ProtectedRoute>} />
            <Route path="author/profile" element={<ProtectedRoute requiredRole="author"><AuthorProfile /></ProtectedRoute>} />
            
            {/* Author Routes */}
            <Route path="manuscripts">
              <Route index element={<ManuscriptList />} />
              <Route path="submit" element={<ManuscriptSubmission />} />
              <Route path=":id" element={<ManuscriptDetail />} />
              <Route path=":id/revise" element={<ManuscriptSubmission />} />
            </Route>

            {/* Reviewer Routes */}
            <Route path="reviewer">
              <Route path="dashboard" element={<ProtectedRoute requiredRole="reviewer"><ReviewerDashboard /></ProtectedRoute>} />
              <Route path="invitations" element={<ProtectedRoute requiredRole="reviewer"><ReviewerInvitations /></ProtectedRoute>} />
              <Route path="review/:invitationId" element={<ProtectedRoute requiredRole="reviewer"><ReviewForm /></ProtectedRoute>} />
            </Route>

            {/* Editor Routes */}
            <Route path="editor">
              <Route path="queue" element={<ProtectedRoute requiredRole="editor"><EditorQueue /></ProtectedRoute>} />
              <Route path="manuscript/:id" element={<ProtectedRoute requiredRole="editor"><EditorManuscriptDetail /></ProtectedRoute>} />
            </Route>

            {/* Admin Routes */}
            <Route path="admin">
              <Route index element={<ProtectedRoute requiredRole="admin"><AdminPanel /></ProtectedRoute>} />
              <Route path="users" element={<ProtectedRoute requiredRole="admin"><UserManagement /></ProtectedRoute>} />
              <Route path="journals" element={<ProtectedRoute requiredRole="admin"><JournalManagement /></ProtectedRoute>} />
            </Route>

            {/* Common Routes */}
            <Route path="notifications" element={<div>Notifications Page</div>} />
            <Route path="profile" element={<div>Profile Page</div>} />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to={user ? "/dashboard" : "/public"} />} />
          
          {/* 404 Page */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-secondary-900 mb-4">404</h1>
                <p className="text-secondary-600 mb-4">Page not found</p>
                <button 
                  onClick={() => window.history.back()} 
                  className="btn-primary"
                >
                  Go Back
                </button>
              </div>
            </div>
          } />
        </Routes>

        {/* Toast Notifications */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </div>
    </Router>
  );
}

export default App;
