import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { existsSync } from 'node:fs';
import path from 'node:path';
import apiRouter from './api/routes';
import { errorHandlers } from './errors';
import './lib/auth/auth-handlers';

const app = express();

// serve per leggere l'IP reale del client anche dietro un proxy (Render, Railway...)
app.set('trust proxy', true);

app.use(cors());
app.use(morgan('tiny'));
app.use(express.json());

app.use('/api', apiRouter);

// rotta /api che non esiste -> 404 in JSON (non la pagina Angular)
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'NotFound', message: `Rotta non trovata: ${req.method} ${req.originalUrl}` });
});

// SEMPRE dopo le rotte: trasformano gli errori in risposte JSON
app.use(errorHandlers);

/**
 * DEPLOY: se esiste la build di Angular (npm run build nella cartella principale),
 * Express serve anche il sito. Così frontend e backend stanno sullo stesso
 * indirizzo e le chiamate /api funzionano come in locale.
 * In sviluppo la cartella non c'è (o viene ignorata) e usi ng serve come sempre.
 */
const frontendDir = path.resolve(__dirname, '../../frontend/dist/frontend/browser');
if (existsSync(frontendDir)) {
  app.use(express.static(frontendDir));
  // qualsiasi altro indirizzo (es. /home, /examples/3) -> index.html, poi decide il router di Angular
  app.use((req, res) => res.sendFile(path.join(frontendDir, 'index.html')));
}

export default app;
