import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Login } from './pages/Login';
import Dashboard from './pages/Dashboard';

// Placeholder pages until full implementation
const DevicesPage: React.FC = () => (
  <div className="space-y-4">
    <h2 className="text-2xl font-bold text-white">Gestión de Dispositivos</h2>
    <p className="text-slate-400 text-sm">Próximamente: Registro y administración del parque de equipos industriales.</p>
    <div className="bg-slate-900 border border-dashed border-slate-700 rounded-xl h-64 flex items-center justify-center">
      <span className="text-slate-600 text-sm">Módulo en construcción</span>
    </div>
  </div>
);

const ReportsPage: React.FC = () => (
  <div className="space-y-4">
    <h2 className="text-2xl font-bold text-white">Generación de Reportes PDF</h2>
    <p className="text-slate-400 text-sm">Próximamente: Exportación de informes de telemetría por rango de fechas.</p>
    <div className="bg-slate-900 border border-dashed border-slate-700 rounded-xl h-64 flex items-center justify-center">
      <span className="text-slate-600 text-sm">Módulo en construcción</span>
    </div>
  </div>
);

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes under DashboardLayout */}
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/devices" element={<DevicesPage />} />
              <Route path="/reports" element={<ReportsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
