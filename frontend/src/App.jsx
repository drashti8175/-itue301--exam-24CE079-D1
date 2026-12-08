import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import BookParcel from './pages/BookParcel';
import MyParcels from './pages/MyParcels';
import TrackParcel from './pages/TrackParcel';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

const AppRoutes = () => {
  const { token, role } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={token ? <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace /> : <Login />}
        />
        <Route path="/track" element={<TrackParcel />} />
        <Route
          path="/book"
          element={<ProtectedRoute role="customer"><BookParcel /></ProtectedRoute>}
        />
        <Route
          path="/my-parcels"
          element={<ProtectedRoute role="customer"><MyParcels /></ProtectedRoute>}
        />
        <Route
          path="/agent"
          element={
            <ProtectedRoute role="agent">
              <Suspense fallback={<div className="loading-wrap"><div className="spinner"/><span>Loading agent tools...</span></div>}>
                <AgentPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AuthProvider>
);

export default App;
