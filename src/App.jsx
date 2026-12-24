import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useQueueStore } from './services/queueStore';
import HomePage from './pages/HomePage';
import DivisionKioskPage from './pages/DivisionKioskPage';
import AdminPage from './pages/AdminPage';
import CountersHubPage from './pages/CountersHubPage';
import CounterPage from './pages/CounterPage';
import DisplayHubPage from './pages/DisplayHubPage';
import DisplayPage from './pages/DisplayPage';
import TrackPage from './pages/TrackPage';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f8fc]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky-200 border-t-[#0b2c71]" />
        <p className="text-base font-semibold text-slate-600">
          Loading QueueLess...
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const store = useQueueStore();

  if (store.loading) {
    return <LoadingScreen />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage store={store} />} />
        <Route
          path="/hospital"
          element={<DivisionKioskPage division="hospital" store={store} />}
        />
        <Route
          path="/bank"
          element={<DivisionKioskPage division="bank" store={store} />}
        />
        <Route path="/admin" element={<AdminPage store={store} />} />
        <Route path="/counters" element={<CountersHubPage store={store} />} />
        <Route
          path="/counter/:division/:id"
          element={<CounterPage store={store} />}
        />
        <Route path="/counter" element={<Navigate to="/counters" replace />} />
        <Route path="/display" element={<DisplayHubPage store={store} />} />
        <Route
          path="/display/hospital"
          element={<DisplayPage division="hospital" store={store} />}
        />
        <Route
          path="/display/bank"
          element={<DisplayPage division="bank" store={store} />}
        />
        <Route path="/track" element={<TrackPage store={store} />} />
        <Route path="/track/:tokenId" element={<TrackPage store={store} />} />
        {/* Friendly redirect for legacy routes */}
        <Route path="/kiosk" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
