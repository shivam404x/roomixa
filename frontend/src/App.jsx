import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { SocketProvider } from './context/SocketContext';
import { AppShell } from './components/layout/AppShell';

import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { FindFlatmatesPage } from './pages/FindFlatmatesPage';
import { RoomTransferPage } from './pages/RoomTransferPage';
import { FlatmateProfilePage } from './pages/FlatmateProfilePage';
import { PropertyDetailsPage } from './pages/PropertyDetailsPage';
import { MessagesPage } from './pages/MessagesPage';
import { ConnectionsPage } from './pages/ConnectionsPage';
import { MyListingsPage } from './pages/MyListingsPage';
import { SavedProfilesPage } from './pages/SavedProfilesPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SocietyPage } from './pages/SocietyPage';
import { NearbyTransfersPage } from './pages/NearbyTransfersPage';
import { PostHubPage } from './pages/PostHubPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { HelpSupportPage } from './pages/HelpSupportPage';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        <p className="text-xs font-bold uppercase tracking-widest text-brand-700">
          Loading ROOMIXA...
        </p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <AppShell>
            <LandingPage />
          </AppShell>
        }
      />

      {/* Auth */}
      <Route
        path="/welcome"
        element={
          <AppShell>
            <AuthPage mode="welcome" />
          </AppShell>
        }
      />
      <Route
        path="/login"
        element={
          <AppShell>
            <AuthPage mode="login" />
          </AppShell>
        }
      />
      <Route
        path="/signup"
        element={
          <AppShell>
            <AuthPage mode="signup" />
          </AppShell>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <AppShell>
            <AuthPage mode="forgot" />
          </AppShell>
        }
      />
      <Route
        path="/reset-password/:token"
        element={
          <AppShell>
            <AuthPage mode="reset" />
          </AppShell>
        }
      />
      <Route
        path="/verify-email/:token"
        element={
          <AppShell>
            <AuthPage mode="verify" />
          </AppShell>
        }
      />

      {/* Service 1: Find Roommates */}
      <Route
        path="/roommates"
        element={
          <AppShell>
            <FindFlatmatesPage />
          </AppShell>
        }
      />
      <Route
        path="/roommates/:id"
        element={
          <AppShell>
            <FlatmateProfilePage />
          </AppShell>
        }
      />
      <Route path="/flatmates" element={<Navigate to="/roommates" replace />} />
      <Route path="/flatmates/:id" element={<FlatmateProfilePage />} />

      {/* Service 2: Room Transfer */}
      <Route
        path="/room-transfer"
        element={
          <AppShell>
            <RoomTransferPage />
          </AppShell>
        }
      />
      <Route
        path="/nearby-transfers"
        element={
          <AppShell>
            <NearbyTransfersPage />
          </AppShell>
        }
      />
      <Route
        path="/room-transfer/:id"
        element={
          <AppShell>
            <PropertyDetailsPage />
          </AppShell>
        }
      />
      <Route
        path="/flats/:id"
        element={
          <AppShell>
            <PropertyDetailsPage />
          </AppShell>
        }
      />
      <Route
        path="/societies/:idOrKey"
        element={
          <AppShell>
            <SocietyPage />
          </AppShell>
        }
      />

      {/* Authenticated Student Flows */}
      <Route
        path="/onboarding"
        element={
          <AppShell>
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/dashboard"
        element={
          <AppShell>
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/messages"
        element={
          <AppShell hideFooter>
            <ProtectedRoute>
              <MessagesPage />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/connections"
        element={
          <AppShell>
            <ProtectedRoute>
              <ConnectionsPage />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/my-transfers"
        element={
          <AppShell>
            <ProtectedRoute>
              <MyListingsPage />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route path="/my-listings" element={<Navigate to="/my-transfers" replace />} />
      <Route
        path="/saved"
        element={
          <AppShell>
            <ProtectedRoute>
              <SavedProfilesPage />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/settings"
        element={
          <AppShell>
            <ProtectedRoute>
              <SettingsPage defaultTab="menu" />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/edit-profile"
        element={
          <AppShell>
            <ProtectedRoute>
              <SettingsPage defaultTab="profile" />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/verification"
        element={
          <AppShell>
            <ProtectedRoute>
              <SettingsPage defaultTab="verification" />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/post"
        element={
          <AppShell>
            <ProtectedRoute>
              <PostHubPage />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/notifications"
        element={
          <AppShell>
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          </AppShell>
        }
      />
      <Route
        path="/support"
        element={
          <AppShell>
            <HelpSupportPage />
          </AppShell>
        }
      />
      <Route
        path="/admin"
        element={
          <AppShell>
            <ProtectedRoute adminOnly>
              <AdminDashboardPage />
            </ProtectedRoute>
          </AppShell>
        }
      />

      {/* Redirect removed marketplace routes cleanly */}
      <Route path="/listings" element={<Navigate to="/room-transfer" replace />} />
      <Route path="/flats" element={<Navigate to="/room-transfer" replace />} />
      <Route path="/rooms" element={<Navigate to="/room-transfer" replace />} />
      <Route path="/pg" element={<Navigate to="/room-transfer" replace />} />
      <Route path="/student-zone" element={<Navigate to="/roommates" replace />} />
      <Route
        path="*"
        element={
          <AppShell>
            <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                404 • Page Not Found
              </span>
              <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">
                Oops, this ROOMIXA page doesn&apos;t exist.
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Explore compatible roommates or verified room transfers across India.
              </p>
              <div className="mt-6 flex gap-3">
                <a
                  href="/roommates"
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
                >
                  Find Roommates
                </a>
                <a
                  href="/room-transfer"
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  Room Transfer
                </a>
              </div>
            </div>
          </AppShell>
        }
      />
    </Routes>
  );
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
            Something went wrong
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
            Could not load this ROOMIXA view
          </h1>
          <p className="mt-2 text-sm text-slate-500">{this.state.message}</p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              Back to Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const tree = (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <LocationProvider>
            <SocketProvider>
              <BrowserRouter>
                <AppErrorBoundary>
                  <AppRoutes />
                </AppErrorBoundary>
              </BrowserRouter>
            </SocketProvider>
          </LocationProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );

  if (GOOGLE_CLIENT_ID) {
    return <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>{tree}</GoogleOAuthProvider>;
  }
  return tree;
}
