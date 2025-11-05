import { Router } from 'express';
import { authJwt } from '../middleware/auth.js';
import { summary } from '../controllers/analytics.controller.js';

const router = Router();

router.use(authJwt);
router.get('/summary', summary);

export default router;
