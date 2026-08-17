import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';

// Page Imports
import Login from './pages/Login';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ApplyLeave from './pages/ApplyLeave';
import LeaveHistory from './pages/LeaveHistory';
import ManagerDashboard from './pages/ManagerDashboard';
import ManageRequests from './pages/ManageRequests';

// Protected Route for authenticated users
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-500 font-medium">Loading session...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Protected Route enforcing specific user roles
const RoleProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-500 font-medium">Loading session...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    // Redirect unauthorized roles to their default dash
    const fallbackPath = user.role === 'manager' ? '/manager-dashboard' : '/dashboard';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
};

// Main Routing Container Layout
const MainLayout = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <Routes>
          {/* Employee Routes */}
          <Route
            path="/dashboard"
            element={
              <RoleProtectedRoute allowedRole="employee">
                <EmployeeDashboard />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/apply-leave"
            element={
              <RoleProtectedRoute allowedRole="employee">
                <ApplyLeave />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/leave-history"
            element={
              <RoleProtectedRoute allowedRole="employee">
                <LeaveHistory />
              </RoleProtectedRoute>
            }
          />

          {/* Manager Routes */}
          <Route
            path="/manager-dashboard"
            element={
              <RoleProtectedRoute allowedRole="manager">
                <ManagerDashboard />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/manage-requests"
            element={
              <RoleProtectedRoute allowedRole="manager">
                <ManageRequests />
              </RoleProtectedRoute>
            }
          />

          {/* Fallbacks */}
          <Route
            path="*"
            element={
              user ? (
                <Navigate to={user.role === 'manager' ? '/manager-dashboard' : '/dashboard'} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </main>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Login Route (Public) */}
          <Route path="/login" element={<Login />} />

          {/* All other routes are nested inside MainLayout which handles navbar */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
