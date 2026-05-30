import express from 'express';
import { getAdminDashboard, getStudentDashboard } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/admin', requireRole('admin'), getAdminDashboard);
router.get('/student', requireRole('student'), getStudentDashboard);

export default router;
