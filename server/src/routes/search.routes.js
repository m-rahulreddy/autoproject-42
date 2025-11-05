import { Router } from 'express';
import { authJwt } from '../middleware/auth.js';
import { search } from '../controllers/search.controller.js';

const router = Router();

router.use(authJwt);
router.get('/', search);

export default router;
