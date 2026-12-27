import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import app from './server.js';

const localApp = express();
const port = Number(process.env.PORT ?? 3000);
const projectRoot = process.cwd();
const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');

localApp.use(app);

async function startLocalServer() {
  if (isProduction) {
    localApp.use(express.static(path.join(projectRoot, 'dist')));
    localApp.get('*', (_request, response) => response.sendFile(path.join(projectRoot, 'dist', 'index.html')));
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ root: projectRoot, server: { middlewareMode: true, hmr: false }, appType: 'spa' });
    localApp.use(vite.middlewares);
  }

  localApp.listen(port, '0.0.0.0', () => console.log(`Trimlark is running on port ${port}`));
}

startLocalServer().catch((error) => {
  console.error('Trimlark could not start:', error);
  process.exitCode = 1;
});
