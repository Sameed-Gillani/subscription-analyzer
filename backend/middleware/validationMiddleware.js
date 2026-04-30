const { body, validationResult } = require('express-validator');

// Middleware 2: Input validation

const VALID_CATEGORIES = [
  'Entertainment', 'Music', 'Software & SaaS', 'Fitness & Health',
  'News & Education', 'Cloud Storage', 'Gaming', 'Utilities', 'Shopping', 'Other',
];

// Validation rules for registration
const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 50 }).withMessage('Name too long'),
  body('email').isEmail().withMessage('Invalid email format').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

// Validation rules for login
const validateLogin = [
  body('email').isEmail().withMessage('Invalid email format').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

// Validation rules for subscription creation/update
const validateSubscription = [
  body('name').trim().notEmpty().withMessage('Subscription name is required').isLength({ max: 100 }).withMessage('Name too long'),
  body('cost').isFloat({ min: 0 }).withMessage('Cost must be a non-negative number'),
  body('billingCycle').isIn(['monthly', 'yearly', 'weekly']).withMessage('Invalid billing cycle'),
  body('startDate').isISO8601().withMessage('Invalid date format'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(VALID_CATEGORIES).withMessage('Invalid category'),
];

// Handler to return validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = { validateRegister, validateLogin, validateSubscription, handleValidationErrors };
