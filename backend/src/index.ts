import 'reflect-metadata';
import { createServer } from 'node:http';
import mongoose from 'mongoose';
import app from './app';
import { config } from './config';

mongoose.set('debug', true);

mongoose
  .connect(config.mongoUri)
  .then(() => {
    createServer(app).listen(config.port, () => {
      console.log(`Server in ascolto su http://localhost:${config.port}`);
    });
  })
  .catch((err) => {
    console.error('Errore di connessione a MongoDB:', err);
  });
