import { Router } from 'express';
import { authJwt } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { listClients, getClient, createClient, updateClient, deleteClient } from '../controllers/clients.controller.js';

const router = Router();

router.use(authJwt);

router.get('/', requireRole(['creator']), listClients);
router.get('/:id', requireRole(['creator']), getClient);
router.post('/', requireRole(['creator']), createClient);
router.put('/:id', requireRole(['creator']), updateClient);
router.delete('/:id', requireRole(['creator']), deleteClient);

export default router;
