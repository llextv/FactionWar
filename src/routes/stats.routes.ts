import express from 'express';
import statsServices from '../services/stats.services';

const router = express.Router();

router.get('/statsindex', statsServices.getIndex);
router.get('/statsstats', statsServices.getStats);
router.get('/statsstatus', statsServices.getStatus);

export default router;