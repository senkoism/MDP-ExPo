import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { useAuth } from '../context/AuthContext';
import { Explore } from '../pages/Explore';
import { Home } from '../pages/Home';
import { Login } from '../pages/Login';
import { Notifications } from '../pages/Notifications';
import { PostDetail } from '../pages/PostDetail';
import { Profile } from '../pages/Profile';
import { Register } from '../pages/Register';
import { Settings } from '../pages/Settings';
import { VerifyOtp } from '../pages/VerifyOtp';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
  return (
    <Routes>
      {/* Auth routes (no app chrome) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />

      {/* App shell routes */}
      <Route element={<PageShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
