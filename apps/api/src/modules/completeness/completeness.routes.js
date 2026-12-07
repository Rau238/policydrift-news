import { Router } from 'express';
import {
  computeCountryCompleteness,
  computeRelationshipCompleteness,
  listCountryCompleteness,
  listRelationshipCompleteness,
} from './completeness.service.js';

const router = Router();

router.get('/country/:code', async (req, res, next) => {
  try {
    const data = await computeCountryCompleteness(req.params.code);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/relationship/:a/:b', async (req, res, next) => {
  try {
    const data = await computeRelationshipCompleteness(req.params.a, req.params.b);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/countries', async (req, res, next) => {
  try {
    const data = await listCountryCompleteness({
      limit: req.query.limit,
      offset: req.query.offset,
    });
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.get('/relationships', async (req, res, next) => {
  try {
    const data = await listRelationshipCompleteness({
      limit: req.query.limit,
      offset: req.query.offset,
    });
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

export default router;
