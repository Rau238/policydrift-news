import { Router } from 'express';
import { requireRole } from '../../middleware/auth.middleware.js';
import * as controller from './relationship.controller.js';

const router = Router();

// Public routes
router.get('/', controller.listRelationships);
router.get('/featured', controller.getFeatured);
router.get('/:a/:b', controller.getRelationship);
router.get('/:a/:b/timeline', controller.getTimeline);
router.get('/:a/:b/comparison', controller.getComparison);
router.get('/:a/:b/news', controller.getNews);

// Admin / Editor routes
router.post('/', requireRole('admin', 'editor'), controller.createRelationship);
router.put('/:a/:b', requireRole('admin', 'editor'), controller.updateRelationship);
router.post('/:a/:b/events', requireRole('admin', 'editor'), controller.addEvent);

// Admin-only routes
router.delete('/:a/:b/events/:id', requireRole('admin'), controller.removeEvent);
router.post('/:a/:b/resync', requireRole('admin'), controller.resyncRelationship);

export default router;
