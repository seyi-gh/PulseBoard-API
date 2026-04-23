import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import { createSchema } from './db/schema';
import { helmetMiddleware, corsMiddleware, apiLimiter } from './middleware/security';
import { metricsRouter } from './routes/metrics';
import { attachWebSocket } from './ws/server';
import { startSimulator } from './seed/simulator';

dotenv.config();

const PORT = parseInt(process.env.PORT ?? '4000', 10);
const app = express();

app.set('trust proxy', 1);
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: '10kb' }));

app.use('/api/metrics', apiLimiter, metricsRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function bootstrap(): Promise<void> {
  await createSchema();
  const server = http.createServer(app);
  attachWebSocket(server);
  if (process.env.NODE_ENV !== 'production') {
    startSimulator();
  }
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

bootstrap().catch((err) => {
  console.error('Bootstrap failed:', err);
  process.exit(1);
});