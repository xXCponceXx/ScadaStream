import express from 'express';
import cors from 'cors';
import authRoutes from './http/routes/auth.routes';
import deviceRoutes from './http/routes/device.routes';
import telemetryRoutes from './http/routes/telemetry.routes';
import reportRoutes from './http/routes/report.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/devices', deviceRoutes);
app.use('/api/v1/telemetry', telemetryRoutes);
app.use('/api/v1/reports', reportRoutes);

export { app };
