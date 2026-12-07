import { Router } from 'express';
import * as ctrl from './summits.controller.js';
import { requireRole } from '../../middleware/auth.middleware.js';

const router = Router();

// Public endpoints
router.get('/', ctrl.getSummits);
router.get('/all', ctrl.getAllSummits);

// Admin CRUD behind RBAC
router.post('/', requireRole('admin'), ctrl.createSummit);
router.put('/:id', requireRole('admin'), ctrl.updateSummit);
router.delete('/:id', requireRole('admin'), ctrl.deleteSummit);

export default router;
