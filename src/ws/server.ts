import { WebSocketServer, WebSocket } from 'ws';
import { IncomingMessage, Server } from 'http';
import { getMetrics } from '../routes/metrics';
import { WsMessage } from '../types';
import { isOriginAllowed } from '../middleware/security';

const BROADCAST_INTERVAL_MS = 5000;

function validateOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  return isOriginAllowed(origin);
}

function send(ws: WebSocket, msg: WsMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

export function attachWebSocket(server: Server): void {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    if (!validateOrigin(req)) {
      ws.close(1008, 'Origin not allowed');
      return;
    }

    // Send initial metrics on connect
    getMetrics({}).then((payload) => {
      send(ws, { type: 'metrics_update', payload });
    }).catch(() => {
      send(ws, { type: 'error', payload: { message: 'Failed to load metrics' } });
    });

    ws.on('error', (err) => console.error('WS client error:', err));
  });

  // Broadcast to all connected clients every 5s
  setInterval(async () => {
    if (wss.clients.size === 0) return;
    try {
      const payload = await getMetrics({});
      const msg: WsMessage = { type: 'metrics_update', payload };
      wss.clients.forEach((ws) => send(ws, msg));
    } catch (err) {
      console.error('WS broadcast error:', err);
    }
  }, BROADCAST_INTERVAL_MS);

  console.log('WebSocket server attached at /ws');
}