import cors from 'cors';
import express from 'express';
import { TOKKA_VERSION } from '@tokka/shared';

export function createApp() {
  const app = express();
  app.use(cors());
  app.get('/health', (_req, res) => {
    res.json({ ok: true, version: TOKKA_VERSION });
  });
  return app;
}

const isEntrypoint = process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js');
if (isEntrypoint) {
  const port = Number(process.env.PORT ?? 3001);
  createApp().listen(port, () => {
    console.log(`Tokka server listening on http://localhost:${port}`);
  });
}
