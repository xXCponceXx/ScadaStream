import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import { app } from './app';
import { SocketServer } from './sockets/socket.server';

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Inicializar sockets
SocketServer.getInstance().init(server);

server.listen(PORT, () => {
  console.log(`[ScadaStream Backend] Servidor corriendo en el puerto ${PORT}`);
});
