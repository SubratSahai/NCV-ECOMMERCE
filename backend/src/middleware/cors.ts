import cors from 'cors';
import { config } from '../config';

const allowedOrigins = config.corsOrigin.split(',').map((o) => o.trim());

export const corsMiddleware = cors({
  origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
