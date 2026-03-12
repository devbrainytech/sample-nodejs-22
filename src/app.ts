import express, { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerSpecs from './config/swagger';
import { config } from './config/env';
import { logger } from './config/logger';
import { corsMiddleware, requestLogger, errorHandler } from './middleware/index';
import routes from './routes/index';

export function createApp(): Express {
  const app = express();

  // Trust proxy
  app.set('trust proxy', 1);

  // Security middleware
  app.use(helmet());

  // CORS
  const allowedOrigins = config.ALLOWED_ORIGINS.split(',');
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  // Body parsers
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: config.RATE_LIMIT_WINDOW_MS,
    max: config.RATE_LIMIT_MAX_REQUESTS,
    message: 'Too many requests from this IP, please try again later.',
  });

  app.use('/api/', limiter);

  // Request logging
  app.use(requestLogger);

  // Custom CORS middleware
  app.use(corsMiddleware);

  // Swagger Documentation
  app.use('/api/docs', swaggerUi.serve);
  app.get('/api/docs', swaggerUi.setup(swaggerSpecs, { swaggerOptions: { persistAuthorization: true } }));

  // API Routes
  app.use('/api', routes);

  // Error handling (MUST be last)
  app.use(errorHandler);

  logger.info('✅ Express app configured successfully');

  return app;
}

export default createApp;
