import express from 'express';
import { getStudents } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/students', requireRole('admin'), getStudents);

export default router;
