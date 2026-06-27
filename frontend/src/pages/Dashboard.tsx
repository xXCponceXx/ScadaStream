import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Activity, Cpu, WifiOff, Wifi, ChevronDown, Radio } from 'lucide-react';
import { api } from '../services/api';
import type { Device } from '../types';
import { useTelemetry } from '../hooks/useTelemetry';

// Colors for multiple dynamic chart lines
const LINE_COLORS = ['#06b6d4', '#a78bfa', '#34d399', '#f97316', '#f43f5e', '#facc15'];

const Dashboard: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [loadingDevices, setLoadingDevices] = useState(true);

  const { telemetryData, isConnected, clearTelemetry } = useTelemetry(selectedDeviceId);

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const result = await api.get<Device[]>('/devices');
        setDevices(result);
      } catch {
        setDevices([]);
      } finally {
        setLoadingDevices(false);
      }
    };
    fetchDevices();
  }, []);

  const totalDevices = devices.length;
  const onlineDevices = devices.filter((d) => d.status === 'ONLINE').length;
  const offlineDevices = devices.filter((d) => d.status === 'OFFLINE').length;
  const maintenanceDevices = devices.filter((d) => d.status === 'MAINTENANCE').length;

  // Prepare chart data and extract numeric keys from payload
  const chartData = telemetryData.map((t) => {
    const numericFields: Record<string, number> = {};
    if (t.payload && typeof t.payload === 'object') {
      Object.entries(t.payload).forEach(([k, v]) => {
        if (typeof v === 'number') {
          numericFields[k] = v;
        }
      });
    }
    return {
      time: new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      ...numericFields,
    };
  });

  const numericKeys = chartData.length > 0
    ? Object.keys(chartData[0]).filter((k) => k !== 'time')
    : [];

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  const handleSelectDevice = (id: string) => {
    clearTelemetry();
    setSelectedDeviceId(id);
  };

  return (
    <div className="space-y-8">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Industrial</h1>
          <p className="text-slate-400 text-sm mt-1">Monitoreo en tiempo real del parque de dispositivos IoT</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${isConnected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-ping' : 'bg-red-400'}`}></span>
          {isConnected ? 'WebSocket Conectado' : 'Sin Conexión'}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-cyan-500/10 rounded-lg">
            <Cpu size={22} className="text-cyan-400" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Total Dispositivos</p>
            <p className="text-3xl font-bold text-white mt-0.5">{totalDevices}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-lg">
            <Wifi size={22} className="text-emerald-400" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Online</p>
            <p className="text-3xl font-bold text-emerald-400 mt-0.5">{onlineDevices}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-red-500/10 rounded-lg">
            <WifiOff size={22} className="text-red-400" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Offline</p>
            <p className="text-3xl font-bold text-red-400 mt-0.5">{offlineDevices}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-lg">
            <Activity size={22} className="text-amber-400" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Mantenimiento</p>
            <p className="text-3xl font-bold text-amber-400 mt-0.5">{maintenanceDevices}</p>
          </div>
        </div>
      </div>

      {/* Device Selector & Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Radio size={18} className="text-purple-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm">Telemetría en Tiempo Real</h3>
              {selectedDevice && (
                <p className="text-slate-500 text-xs mt-0.5">
                  S/N: {selectedDevice.serialNumber} — {selectedDevice.type} — {selectedDevice.location || 'Sin ubicación'}
                </p>
              )}
            </div>
          </div>

          {/* Device Selector */}
          <div className="relative">
            <select
              value={selectedDeviceId}
              onChange={(e) => handleSelectDevice(e.target.value)}
              disabled={loadingDevices}
              className="appearance-none bg-slate-950 border border-slate-700 hover:border-cyan-500 text-slate-200 text-sm rounded-lg py-2.5 pl-4 pr-10 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer disabled:opacity-50"
            >
              <option value="">-- Seleccionar Dispositivo --</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} [{d.status}]
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Chart Area */}
        {!selectedDeviceId ? (
          <div className="h-72 flex items-center justify-center border border-dashed border-slate-800 rounded-lg">
            <div className="text-center text-slate-600">
              <Cpu size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">Selecciona un dispositivo para visualizar su telemetría</p>
            </div>
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-72 flex items-center justify-center border border-dashed border-slate-800 rounded-lg">
            <div className="text-center text-slate-600">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent mx-auto mb-3"></div>
              <p className="text-sm font-medium">Esperando datos de telemetría en tiempo real...</p>
              <p className="text-xs mt-1 text-slate-700">Ingesta vía POST /api/v1/telemetry/ingest</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10, fill: '#64748b' }}
                stroke="#334155"
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#64748b' }}
                stroke="#334155"
                width={45}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#1e293b',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
              {numericKeys.map((key, i) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={LINE_COLORS[i % LINE_COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}

        {/* Bottom reading count */}
        {chartData.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center">
            <p className="text-xs text-slate-600">
              {chartData.length} lecturas en buffer (máx. 50)
            </p>
            <button
              onClick={clearTelemetry}
              className="text-xs text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
            >
              Limpiar buffer
            </button>
          </div>
        )}
      </div>

      {/* Device list table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-white font-semibold text-sm mb-4">Inventario de Dispositivos</h3>
        {loadingDevices ? (
          <p className="text-slate-500 text-sm">Cargando dispositivos...</p>
        ) : devices.length === 0 ? (
          <p className="text-slate-500 text-sm">No hay dispositivos registrados aún.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-500 uppercase tracking-wider border-b border-slate-800">
                  <th className="text-left pb-3 pr-4 font-medium">Nombre</th>
                  <th className="text-left pb-3 pr-4 font-medium">Tipo</th>
                  <th className="text-left pb-3 pr-4 font-medium">Serial</th>
                  <th className="text-left pb-3 pr-4 font-medium">Ubicación</th>
                  <th className="text-left pb-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {devices.map((device) => (
                  <tr key={device.id} className="text-slate-300 hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 pr-4 font-medium text-white">{device.name}</td>
                    <td className="py-3 pr-4 text-slate-400">{device.type}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-500">{device.serialNumber}</td>
                    <td className="py-3 pr-4 text-slate-400">{device.location || '—'}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                        device.status === 'ONLINE'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : device.status === 'MAINTENANCE'
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          device.status === 'ONLINE' ? 'bg-emerald-400' : device.status === 'MAINTENANCE' ? 'bg-amber-400' : 'bg-red-400'
                        }`}></span>
                        {device.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
