import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { getCurrentUser } from './services/apiService';

const Welcome = lazy(() => import('./pages/Welcome'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Payment = lazy(() => import('./pages/Payment'));
const Feedback = lazy(() => import('./pages/Feedback'));
const AddWorker = lazy(() => import('./pages/AddWorker'));
const DashboardLayout = lazy(() => import('./components/DashboardLayout'));

// Wrapper untuk memproteksi rute privat (wajib login)
const ProtectedRoute = ({ children }) => {
  const user = getCurrentUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Wrapper untuk memproteksi rute khusus admin
const AdminRoute = ({ children }) => {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

// Wrapper untuk memproteksi rute publik (jika sudah login tidak bisa buka halaman ini lagi)
const PublicRoute = ({ children }) => {
  const user = getCurrentUser();
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function App() {
  const Fallback = () => (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-12 w-12 bg-primary rounded-full mb-4"></div>
        <div className="h-4 w-32 bg-gray-300 rounded"></div>
      </div>
    </div>
  );

  return (
    <Router>
      <Suspense fallback={<Fallback />}>
        <Routes>
          {/* Rute Publik */}
          <Route 
            path="/" 
            element={
              <PublicRoute>
                <Welcome />
              </PublicRoute>
            } 
          />
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />

          {/* Rute Privat */}
          <Route 
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route 
              path="/add-worker" 
              element={
                <AdminRoute>
                  <AddWorker />
                </AdminRoute>
              } 
            />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;