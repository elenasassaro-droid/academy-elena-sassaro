import { validationHandler } from './validation-error';
import { notFoundHandler } from './not-found.error';
import { badRequestHandler } from './bad-request.error';
import { genericErrorHandler } from './generic';

// L'ordine conta: il generico (500) va per ultimo
export const errorHandlers = [validationHandler, notFoundHandler, badRequestHandler, genericErrorHandler];

export { NotFoundError } from './not-found.error';
export { BadRequestError } from './bad-request.error';
export { UserExistsError } from './user-exists.error';
export { ValidationError } from './validation-error';
