const { body, validationResult } = require('express-validator');

// Validation rules for user registration
exports.registerValidation = [
  body('first_name')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('First name must be 2-100 characters'),
  body('last_name')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Last name must be 2-100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .trim()
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('grade')
    .optional()
    .isInt({ min: 1, max: 8 })
    .withMessage('Grade must be between 1 and 8'),
  body('age')
    .optional()
    .isInt({ min: 5, max: 18 })
    .withMessage('Age must be between 5 and 18')
];

// Validation rules for login
exports.loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .trim()
    .notEmpty()
    .withMessage('Password is required')
];

// Validation rules for creating questions
exports.questionValidation = [
  body('topic_id')
    .isInt({ min: 1 })
    .withMessage('Valid topic ID is required'),
  body('grade_id')
    .isInt({ min: 1, max: 8 })
    .withMessage('Grade must be between 1 and 8'),
  body('question_text')
    .trim()
    .notEmpty()
    .withMessage('Question text is required'),
  body('option_a')
    .trim()
    .notEmpty()
    .withMessage('Option A is required'),
  body('option_b')
    .trim()
    .notEmpty()
    .withMessage('Option B is required'),
  body('option_c')
    .trim()
    .notEmpty()
    .withMessage('Option C is required'),
  body('option_d')
    .trim()
    .notEmpty()
    .withMessage('Option D is required'),
  body('correct_option')
    .isIn(['a', 'b', 'c', 'd'])
    .withMessage('Correct option must be a, b, c, or d')
];

// Check validation results
exports.checkValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};
