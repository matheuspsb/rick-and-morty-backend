import express from 'express';
import { router } from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';

export const app = express();

app.use(router);
app.use(errorHandler);
