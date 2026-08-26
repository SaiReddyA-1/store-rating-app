import { body, param, validationResult } from 'express-validator';

// Validation rules come straight from the challenge brief:
//   Name      min 20, max 60 characters
//   Address   max 400 characters
//   Password  8 to 16 characters, at least 1 uppercase and 1 special character
//   Email     standard email format
//   Rating    integer between 1 and 5
//
// The brief lists these in one block without scoping them to a single form, so
// the name rule is applied to store names as well as user names.

const ROLES = ['ADMIN', 'NORMAL_USER', 'STORE_OWNER'];

/** Collects express-validator errors into a single 400 response. */
export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const nameRule = (field = 'name') =>
  body(field)
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Name must be between 20 and 60 characters long.');

const addressRule = body('address')
  .trim()
  .notEmpty()
  .withMessage('Address is required.')
  .isLength({ max: 400 })
  .withMessage('Address cannot exceed 400 characters.');

const emailRule = (field = 'email') =>
  body(field)
    .trim()
    .isEmail()
    .withMessage('Must be a valid email address.')
    .normalizeEmail();

const passwordRule = (field = 'password') =>
  body(field)
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8 to 16 characters long.')
    .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
    .withMessage('Password must contain at least one uppercase letter and one special character.');

/**
 * Public signup. A visitor may register either to rate stores or to run one,
 * so role is accepted but narrowed to those two. The controller re-checks it,
 * because no public route may ever mint an administrator.
 */
export const validateRegister = [
  nameRule(),
  addressRule,
  emailRule(),
  passwordRule(),
  body('role')
    .optional()
    .isIn(['NORMAL_USER', 'STORE_OWNER'])
    .withMessage('You can register either as a normal user or as a store owner.'),
  handleValidation,
];

/**
 * A store owner creating or editing their own store profile. Same field rules
 * as the admin form minus ownerId, which comes from the signed in user.
 */
export const validateStoreProfile = [nameRule(), addressRule, emailRule(), handleValidation];

/** Admin creating a user of any role. */
export const validateCreateUser = [
  nameRule(),
  addressRule,
  emailRule(),
  passwordRule(),
  body('role')
    .optional()
    .isIn(ROLES)
    .withMessage(`Role must be one of ${ROLES.join(', ')}.`),
  handleValidation,
];

/** Admin creating a store and binding it to an existing store owner. */
export const validateCreateStore = [
  nameRule(),
  addressRule,
  emailRule(),
  body('ownerId').trim().notEmpty().withMessage('A store owner must be selected.'),
  handleValidation,
];

export const validateLogin = [
  emailRule(),
  body('password').notEmpty().withMessage('Password is required.'),
  handleValidation,
];

export const validateUpdatePassword = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  passwordRule('newPassword'),
  handleValidation,
];

export const validateRating = [
  param('storeId').trim().notEmpty().withMessage('Store id is required.'),
  body('value').isInt({ min: 1, max: 5 }).withMessage('Rating must be a whole number between 1 and 5.'),
  handleValidation,
];
