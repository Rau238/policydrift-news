import { Router } from 'express';
import * as ctrl from './country.controller.js';
import * as relCtrl from './bilateralRelations.controller.js';
import { requireRole } from '../../middleware/auth.middleware.js';

function parseMultipartCsv(req, res, next) {
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('application/json') || typeof req.body === 'string') {
    return next();
  }
  if (!contentType.includes('multipart/form-data') && !contentType.includes('text/csv')) {
    return next();
  }

  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const raw = Buffer.concat(chunks).toString('utf8');
    if (contentType.includes('text/csv')) {
      req.csvText = raw;
      return next();
    }
    const boundaryMatch = contentType.match(/boundary=([^;]+)/);
    if (!boundaryMatch) {
      req.csvText = raw;
      return next();
    }
    const boundary = boundaryMatch[1].trim().replace(/^"|"$/g, '');
    const parts = raw.split(`--${boundary}`);
    for (const part of parts) {
      if (part.includes('filename=') || part.includes('name="file"') || part.includes('name="csv"')) {
        const idx = part.indexOf('\r\n\r\n');
        if (idx !== -1) {
          req.csvText = part.slice(idx + 4).replace(/\r\n--$/, '').trim();
          break;
        }
      }
    }
    next();
  });
}

const router = Router();

// Public routes
router.get('/', ctrl.list);
router.get('/:code/news', ctrl.getNews);
router.get('/:code/summary', ctrl.getSummary);
router.get('/:code', ctrl.getOne);

// Protected routes (JWT + RBAC)
router.post('/', requireRole('admin'), ctrl.create);
router.put('/bulk-status', requireRole('admin', 'editor'), ctrl.bulkStatus);
router.put('/:code', requireRole('admin', 'editor'), ctrl.update);
router.delete('/:code', requireRole('admin'), ctrl.remove);

router.get('/:code/relations', relCtrl.listCountryRelations);
router.put('/:code/profile', requireRole('admin', 'editor'), ctrl.updateProfile);

router.post('/:code/organizations', requireRole('admin', 'editor'), ctrl.addOrganization);
router.delete('/:code/organizations/:id', requireRole('admin', 'editor'), ctrl.removeOrganization);

router.post('/:code/events', requireRole('admin', 'editor'), ctrl.addEvent);
router.delete('/:code/events/:id', requireRole('admin', 'editor'), ctrl.removeEvent);

router.post('/import-csv', requireRole('admin'), parseMultipartCsv, ctrl.importCsv);

export default router;
