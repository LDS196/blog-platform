import { body } from 'express-validator';

const contentValidation = body('content')
  .isString()
  .trim()
  .isLength({ min: 20, max: 300 })
  .withMessage('Content must be between 20 and 300 characters');

const commentInputDtoValidation = [contentValidation];

export default commentInputDtoValidation;
