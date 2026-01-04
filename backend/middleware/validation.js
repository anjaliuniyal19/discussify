const { body, validationResult } = require('express-validator');

/**
 * Middleware to validate request inputs
 */
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Invalid request body',
      details: errors.array()
    });
  }
  next();
};

// Validation rules for signup
exports.signupValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// Validation rules for login
exports.loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

// Validation rules for profile update
exports.profileValidation = [
  body('username').optional().trim().isLength({ min: 3, max: 30 }),
  body('bio').optional().isLength({ max: 500 })
];

// Validation rules for community creation
exports.communityValidation = [
  body('name').trim().notEmpty().withMessage('Community name is required'),
  body('description').trim().notEmpty().withMessage('Description is required')
];

// Validation rules for resource sharing
exports.resourceValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('type').isIn(['article', 'video', 'link', 'other']).withMessage('Invalid resource type'),
  body('link').isURL().withMessage('Please provide a valid URL')
];