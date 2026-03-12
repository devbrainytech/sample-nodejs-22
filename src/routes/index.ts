import { Router } from 'express';
import authRoutes from '../modules/auth/routes/auth.routes';

const router = Router();

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * API Routes
 */
router.use('/auth', authRoutes);

/**
 * 404 handler
 */
router.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: 'Route not found',
    path: req.path,
    timestamp: new Date().toISOString(),
  });
});

export default router;
