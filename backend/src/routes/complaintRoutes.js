import express from 'express';
import {
  createComplaint,
  deleteComplaint,
  getAllComplaints,
  getMyComplaints,
  updateComplaintStatus,
} from '../controllers/complaintController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import {
  complaintStatusValidator,
  complaintValidator,
  idParam,
  listFiltersValidator,
  validate,
} from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.post('/', requireRole('student'), complaintValidator, validate, createComplaint);
router.get('/my', requireRole('student'), getMyComplaints);
router.get('/', requireRole('admin'), listFiltersValidator, validate, getAllComplaints);
router.patch('/:id/status', requireRole('admin'), idParam, complaintStatusValidator, validate, updateComplaintStatus);
router.delete('/:id', requireRole('admin'), idParam, validate, deleteComplaint);

export default router;
