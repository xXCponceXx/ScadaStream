import { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import type { Telemetry } from '../types';

export const useTelemetry = (deviceId: string) => {
  const { socket, isConnected } = useSocket();
  const [telemetryData, setTelemetryData] = useState<Telemetry[]>([]);

  useEffect(() => {
    if (!socket || !deviceId) return;

    const handleTelemetryUpdate = (update: { deviceId: string; data: any; timestamp: string }) => {
      if (update.deviceId === deviceId) {
        const newReading: Telemetry = {
          id: Math.random().toString(36).substring(2, 9),
          deviceId: update.deviceId,
          payload: update.data,
          timestamp: update.timestamp,
        };

        setTelemetryData((prev) => {
          const updated = [...prev, newReading];
          if (updated.length > 50) {
            return updated.slice(updated.length - 50);
          }
          return updated;
        });
      }
    };

    socket.on('telemetry_update', handleTelemetryUpdate);

    return () => {
      socket.off('telemetry_update', handleTelemetryUpdate);
    };
  }, [socket, deviceId]);

  return {
    telemetryData,
    isConnected,
    clearTelemetry: () => setTelemetryData([]),
  };
};
