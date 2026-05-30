import express from 'express';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getAllRegistrations,
  getMyRegistrations,
  getRegistrationsByEvent,
  registerForEvent,
  updateEvent,
} from '../controllers/eventController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { eventValidator, idParam, validate } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.post('/', requireRole('admin'), eventValidator, validate, createEvent);
router.get('/', getEvents);
router.get('/my/registrations', requireRole('student'), getMyRegistrations);
router.get('/registrations/all', requireRole('admin'), getAllRegistrations);
router.get('/:id', idParam, validate, getEventById);
router.get('/:id/registrations', requireRole('admin'), idParam, validate, getRegistrationsByEvent);
router.put('/:id', requireRole('admin'), idParam, eventValidator, validate, updateEvent);
router.delete('/:id', requireRole('admin'), idParam, validate, deleteEvent);
router.post('/:id/register', requireRole('student'), idParam, validate, registerForEvent);

export default router;
