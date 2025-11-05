import { Router } from 'express';
import { authJwt } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { listProposals, getProposal, createProposal, updateProposal, deleteProposal, submitProposal, approvalQueue, approverView, approveProposal, rejectProposal } from '../controllers/proposals.controller.js';

const router = Router();

router.use(authJwt);

// Creator endpoints
router.get('/', requireRole(['creator']), listProposals);
router.get('/:id', requireRole(['creator']), getProposal);
router.post('/', requireRole(['creator']), createProposal);
router.put('/:id', requireRole(['creator']), updateProposal);
router.delete('/:id', requireRole(['creator']), deleteProposal);
router.post('/:id/submit', requireRole(['creator']), submitProposal);

// Approver endpoints
router.get('/approver/queue', requireRole(['approver']), approvalQueue);
router.get('/approver/:id', requireRole(['approver']), approverView);
router.post('/:id/approve', requireRole(['approver']), approveProposal);
router.post('/:id/reject', requireRole(['approver']), rejectProposal);

export default router;
