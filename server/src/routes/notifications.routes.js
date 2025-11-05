import { Router } from 'express';
import { authJwt } from '../middleware/auth.js';
import { listMy, unreadCount, markRead } from '../controllers/notifications.controller.js';

const router = Router();

router.use(authJwt);
router.get('/', listMy);
router.get('/unread-count', unreadCount);
router.post('/mark-read', markRead);

export default router;
