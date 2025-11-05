import { Router } from 'express';
import { authJwt } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { listTemplates, getTemplate, createTemplate, updateTemplate, deleteTemplate } from '../controllers/templates.controller.js';

const router = Router();

router.use(authJwt);

// Creators manage their templates
router.get('/', requireRole(['creator']), listTemplates);
router.get('/:id', requireRole(['creator']), getTemplate);
router.post('/', requireRole(['creator']), createTemplate);
router.put('/:id', requireRole(['creator']), updateTemplate);
router.delete('/:id', requireRole(['creator']), deleteTemplate);

export default router;
