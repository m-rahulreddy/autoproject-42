import { Router } from 'express';
import authRoutes from './auth.routes.js';
import { authJwt } from '../middleware/auth.js';
import templateRoutes from './templates.routes.js';
import clientRoutes from './clients.routes.js';
import proposalRoutes from './proposals.routes.js';
import analyticsRoutes from './analytics.routes.js';
import notificationsRoutes from './notifications.routes.js';
import searchRoutes from './search.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);

// Feature routes
router.use('/templates', templateRoutes);
router.use('/clients', clientRoutes);
router.use('/proposals', proposalRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/search', searchRoutes);

// Simple protected test route
router.get('/protected', authJwt, (req, res) => {
  res.json({ message: 'Access granted', user: req.user });
});

export default router;
