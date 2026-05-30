import { body, param, query, validationResult } from 'express-validator';

const categories = ['IT Support', 'Hostel', 'Transport', 'Examination', 'Accounts', 'Academics', 'Library', 'Other'];
const priorities = ['Low', 'Medium', 'High', 'Urgent'];
const complaintStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected', 'Escalated'];
const eventStatuses = ['Open', 'Full', 'Closed', 'Cancelled'];
const fypStatuses = ['Pending', 'In Review', 'Approved', 'Rejected', 'Completed'];
const milestoneStatuses = ['Pending', 'Submitted', 'Approved', 'Needs Revision'];
const announcementPriorities = ['Normal', 'Important', 'Urgent'];
const audiences = ['All', 'Students', 'Admins'];

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(422).json({
    success: false,
    message: 'Validation failed',
    errors: errors.array().map((error) => ({
      field: error.path,
      message: error.msg,
    })),
  });
};

export const idParam = [param('id').isInt({ min: 1 }).withMessage('Valid ID is required')];

export const registerValidator = [
  body('name').trim().isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isStrongPassword({ minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 })
    .withMessage('Password must include uppercase, lowercase, number, and symbol'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('semester').trim().notEmpty().withMessage('Semester is required'),
  body('registration_no').trim().isLength({ min: 5 }).withMessage('Registration number is required'),
];

export const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const complaintValidator = [
  body('title').trim().isLength({ min: 5, max: 180 }).withMessage('Complaint title must be 5-180 characters'),
  body('category').isIn(categories).withMessage('Valid category is required'),
  body('priority').isIn(priorities).withMessage('Valid priority is required'),
  body('description').trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
];

export const complaintStatusValidator = [
  body('status').isIn(complaintStatuses).withMessage('Valid complaint status is required'),
  body('admin_response').optional({ nullable: true }).trim(),
  body('admin_response').custom((value, { req }) => {
    if (['Resolved', 'Rejected'].includes(req.body.status) && (!value || value.trim().length < 10)) {
      throw new Error('Admin response is required when resolving or rejecting a complaint');
    }
    return true;
  }),
];

export const eventValidator = [
  body('title').trim().isLength({ min: 4, max: 180 }).withMessage('Event title must be 4-180 characters'),
  body('description').trim().isLength({ min: 20 }).withMessage('Event description must be at least 20 characters'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('event_date').isISO8601().toDate().withMessage('Valid event date is required'),
  body('event_date').custom((value) => {
    const eventDay = new Date(value);
    const today = new Date();
    eventDay.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    if (eventDay < today) throw new Error('Event date cannot be in the past');
    return true;
  }),
  body('start_time').matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/).withMessage('Valid start time is required'),
  body('end_time').matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/).withMessage('Valid end time is required'),
  body('total_seats').isInt({ min: 1 }).withMessage('Total seats must be greater than 0'),
  body('status').optional().isIn(eventStatuses).withMessage('Valid event status is required'),
];

export const fypGroupValidator = [
  body('group_name').trim().isLength({ min: 3, max: 160 }).withMessage('Group name must be 3-160 characters'),
  body('project_title').trim().isLength({ min: 8, max: 220 }).withMessage('Project title must be 8-220 characters'),
  body('project_description').trim().isLength({ min: 30 }).withMessage('Project description must be at least 30 characters'),
  body('members').optional().isArray().withMessage('Members must be an array of registration numbers or emails'),
];

export const fypReviewValidator = [
  body('status').isIn(['Approved', 'Rejected', 'In Review']).withMessage('Review status must be Approved, Rejected, or In Review'),
];

export const supervisorValidator = [
  body('supervisor_id').isInt({ min: 1 }).withMessage('Valid supervisor is required'),
];

export const milestoneValidator = [
  body('title').trim().isLength({ min: 4, max: 180 }).withMessage('Milestone title must be 4-180 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Milestone description must be at least 10 characters'),
  body('due_date').isISO8601().toDate().withMessage('Valid due date is required'),
  body('status').optional().isIn(milestoneStatuses).withMessage('Valid milestone status is required'),
  body('remarks').optional({ nullable: true }).trim(),
];

export const milestoneUpdateValidator = [
  body('title').optional().trim().isLength({ min: 4, max: 180 }).withMessage('Milestone title must be 4-180 characters'),
  body('description').optional().trim().isLength({ min: 10 }).withMessage('Milestone description must be at least 10 characters'),
  body('due_date').optional().isISO8601().toDate().withMessage('Valid due date is required'),
  body('status').optional().isIn(milestoneStatuses).withMessage('Valid milestone status is required'),
  body('remarks').optional({ nullable: true }).trim(),
];

export const announcementValidator = [
  body('title').trim().isLength({ min: 4, max: 180 }).withMessage('Announcement title must be 4-180 characters'),
  body('message').trim().isLength({ min: 10 }).withMessage('Announcement message must be at least 10 characters'),
  body('priority').isIn(announcementPriorities).withMessage('Valid priority is required'),
  body('audience').isIn(audiences).withMessage('Valid audience is required'),
  body('expiry_date').optional({ nullable: true, checkFalsy: true }).isISO8601().toDate().withMessage('Valid expiry date is required'),
];

export const listFiltersValidator = [
  query('q').optional().trim(),
  query('category').optional().trim(),
  query('priority').optional().trim(),
  query('status').optional().trim(),
];
