import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOKKA_VERSION } from '@tokka/shared';
import cors from 'cors';
import express from 'express';
import { attachSocketServer } from './transport/socketServer.js';

export function createTokkaServer() {
  const app = express();
  app.use(cors());
  app.get('/health', (_req, res) => {
    res.json({ ok: true, version: TOKKA_VERSION });
  });

  if (process.env.NODE_ENV === 'production') {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const clientDist = path.resolve(dir, '../../client/dist');
    if (fs.existsSync(clientDist)) {
      app.use(express.static(clientDist));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(clientDist, 'index.html'));
      });
    }
  }

  const httpServer = http.createServer(app);
  const sockets = attachSocketServer(httpServer);
  return { app, httpServer, ...sockets };
}

const isEntrypoint = process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js');
if (isEntrypoint) {
  const port = Number(process.env.PORT ?? 3001);
  const server = createTokkaServer();
  server.httpServer.listen(port, () => {
    console.log(`Tokka server listening on http://localhost:${port}`);
  });
}
