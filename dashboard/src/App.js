import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import LoadingSpinner from './components/common/LoadingSpinner';
import { DataProvider } from './context/DataContext';

// Lazy load pages for better performance
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Clinics = lazy(() => import('./pages/Clinics'));
const Analytics = lazy(() => import('./pages/Analytics'));
const AdvancedAnalytics = lazy(() => import('./pages/AdvancedAnalytics'));
const Settings = lazy(() => import('./pages/Settings'));

function App() {
  return (
    <DataProvider>
      <Router>
        <div className="flex h-screen bg-gray-100">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            <Suspense fallback={<LoadingSpinner message="Carregando página..." />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/clinics" element={<Clinics />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/advanced-analytics" element={<AdvancedAnalytics />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </Router>
    </DataProvider>
  );
}

export default App;
