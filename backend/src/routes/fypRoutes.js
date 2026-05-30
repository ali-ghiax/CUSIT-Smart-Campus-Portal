import express from 'express';
import {
  assignSupervisor,
  createGroup,
  createMilestone,
  getAllGroups,
  getGroupById,
  getMyFyp,
  getSupervisors,
  reviewGroup,
  updateMilestone,
} from '../controllers/fypController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import {
  fypGroupValidator,
  fypReviewValidator,
  idParam,
  milestoneUpdateValidator,
  milestoneValidator,
  supervisorValidator,
  validate,
} from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.post('/groups', requireRole('student'), fypGroupValidator, validate, createGroup);
router.get('/my', requireRole('student'), getMyFyp);
router.get('/supervisors', getSupervisors);
router.get('/groups', requireRole('admin'), getAllGroups);
router.get('/groups/:id', requireRole('admin'), idParam, validate, getGroupById);
router.patch('/groups/:id/review', requireRole('admin'), idParam, fypReviewValidator, validate, reviewGroup);
router.patch('/groups/:id/supervisor', requireRole('admin'), idParam, supervisorValidator, validate, assignSupervisor);
router.post('/groups/:id/milestones', requireRole('admin'), idParam, milestoneValidator, validate, createMilestone);
router.patch('/milestones/:id', requireRole('admin'), idParam, milestoneUpdateValidator, validate, updateMilestone);

export default router;
