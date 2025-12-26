import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation error',
      details: errors.array(),
    });
  }
  next();
};

export const createSessionValidator = [
  body('userId').optional().isString().trim(),
  validate,
];

export const sessionIdValidator = [
  param('sessionId').isUUID(4).withMessage('Invalid session ID format'),
  validate,
];

export const sendMessageValidator = [
  body('content')
    .isString()
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Message must be between 1 and 10000 characters'),
  validate,
];

export const listMessagesValidator = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('cursor').optional().isMongoId().withMessage('Invalid cursor format'),
  validate,
];

export const exportTranscriptValidator = [
  query('format')
    .optional()
    .isIn(['json', 'markdown'])
    .withMessage('Format must be json or markdown'),
  validate,
];

export const consentValidator = [
  body('fullName')
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Invalid email format'),
  body('phone')
    .isString()
    .trim()
    .matches(/^\+?[1-9]\d{1,14}$/)
    .withMessage('Invalid phone number format'),
  body('consentVersion')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Consent version must be between 1 and 50 characters'),
  body('consentText')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Consent text must be between 1 and 5000 characters'),
  validate,
];
