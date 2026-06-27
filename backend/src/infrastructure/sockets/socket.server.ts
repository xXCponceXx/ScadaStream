import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

export class SocketServer {
  private static instance: SocketServer;
  private io: SocketIOServer | null = null;

  private constructor() {}

  public static getInstance(): SocketServer {
    if (!SocketServer.instance) {
      SocketServer.instance = new SocketServer();
    }
    return SocketServer.instance;
  }

  public init(httpServer: HttpServer): void {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket) => {
      console.log(`[Socket.io] Cliente conectado: ${socket.id}`);

      socket.on('disconnect', () => {
        console.log(`[Socket.io] Cliente desconectado: ${socket.id}`);
      });
    });
  }

  public broadcastTelemetry(deviceId: string, data: any): void {
    if (!this.io) {
      console.warn('[Socket.io] Servidor de sockets no inicializado');
      return;
    }
    this.io.emit('telemetry_update', {
      deviceId,
      data,
      timestamp: new Date(),
    });
  }
}
