// ============================================================
// App.jsx — Root Component with React Router
//
// React Router v6 maps URLs to page components.
// <Routes> decides which page to show based on the URL.
// ============================================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './hooks/useAuth'

// Page components
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import UploadPage from './pages/UploadPage'
import TrainPage from './pages/TrainPage'
import ResultsPage from './pages/ResultsPage'
import ResultDetailPage from './pages/ResultDetailPage'

// Layout component (navbar + sidebar)
import Layout from './components/Layout'

// -------------------------------------------------------
// ProtectedRoute — redirects to /login if not logged in
// Wrap any route that requires authentication with this
// -------------------------------------------------------
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  // While checking localStorage, show nothing (avoid flash)
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-950">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-500" />
    </div>
  )

  // If not logged in, redirect to /login
  if (!user) return <Navigate to="/login" replace />

  return children
}

function App() {
  return (
    // AuthProvider wraps everything so all pages can access auth state
    <AuthProvider>
      <BrowserRouter>
        {/* react-hot-toast: shows popup notifications (success/error) */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1f2937', color: '#f9fafb', border: '1px solid #374151' }
          }}
        />

        <Routes>
          {/* Public routes — no login needed */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes — all wrapped in Layout (navbar) */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            {/* index route = shown at "/" */}
            <Route index element={<DashboardPage />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="train/:datasetId" element={<TrainPage />} />
            <Route path="results" element={<ResultsPage />} />
            <Route path="results/:resultId" element={<ResultDetailPage />} />
          </Route>

          {/* Catch-all: redirect unknown URLs to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
