import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { dashboardStatsQuerySchema } from '../validators/shipment.validator.js';
import { getDashboardStats } from '../controllers/dashboard.controller.js';

const router = Router();

router.get('/stats', validate({ query: dashboardStatsQuerySchema }), getDashboardStats);
router.get('/summary', validate({ query: dashboardStatsQuerySchema }), getDashboardStats);

export default router;
