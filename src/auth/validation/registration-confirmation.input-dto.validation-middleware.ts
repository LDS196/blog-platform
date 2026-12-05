import { body } from 'express-validator';

const registrationConfirmationValidation = [
  body('code')
    .isString()
    .withMessage('Code must be a string')
    .trim()
    .notEmpty()
    .withMessage('Code is required'),
];

export default registrationConfirmationValidation;
