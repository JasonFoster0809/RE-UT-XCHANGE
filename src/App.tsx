import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import VerifiedRoute from './components/common/VerifiedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MarketplacePage from './pages/MarketplacePage';
import CreatePostPage from './pages/CreatePostPage';
import PostDetailPage from './pages/PostDetailPage';
import ChatPage from './pages/ChatPage';

// Layout wrapper
const Layout = () => (
  <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
    <Navbar />
    <main>
      <Outlet />
    </main>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/marketplace" replace />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              <Route path="/posts/:id" element={<PostDetailPage />} />

              {/* Protected Routes */}
              <Route path="/create-post" element={
                <ProtectedRoute>
                  <VerifiedRoute>
                    <CreatePostPage />
                  </VerifiedRoute>
                </ProtectedRoute>
              } />
              
              <Route path="/chat" element={
                <ProtectedRoute>
                  <VerifiedRoute>
                    <ChatPage />
                  </VerifiedRoute>
                </ProtectedRoute>
              } />

              <Route path="/my-posts" element={<ProtectedRoute><div>My Posts Placeholder</div></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><div>Profile Placeholder</div></ProtectedRoute>} />
              <Route path="/verification" element={<ProtectedRoute><div>Verification Placeholder</div></ProtectedRoute>} />
              
              <Route path="*" element={<div className="p-10 text-center">404 Not Found</div>} />
            </Route>
          </Routes>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
