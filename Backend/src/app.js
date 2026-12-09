import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import websiteRoutes from './routes/website.routes.js';

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cors({ origin: env.frontendUrl, credentials: true }));
app.use(cookieParser());

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/websites', websiteRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
