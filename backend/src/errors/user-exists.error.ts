import { BadRequestError } from './bad-request.error';

export class UserExistsError extends BadRequestError {
  constructor() {
    super('email già registrata', 'UserExists');
  }
}
