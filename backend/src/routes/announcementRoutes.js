import express from 'express';
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncements,
  markAnnouncementRead,
  updateAnnouncement,
} from '../controllers/announcementController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { announcementValidator, idParam, validate } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.post('/', requireRole('admin'), announcementValidator, validate, createAnnouncement);
router.get('/', getAnnouncements);
router.put('/:id', requireRole('admin'), idParam, announcementValidator, validate, updateAnnouncement);
router.patch('/:id/read', idParam, validate, markAnnouncementRead);
router.delete('/:id', requireRole('admin'), idParam, validate, deleteAnnouncement);

export default router;
