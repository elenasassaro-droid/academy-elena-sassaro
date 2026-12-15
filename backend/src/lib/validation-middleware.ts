import { plainToInstance } from 'class-transformer';
import { validate as classValidate } from 'class-validator';
import { NextFunction, Response } from 'express';
import { ValidationError } from '../errors/validation-error';
import { TypedRequest } from './typed-request';

type Origin = 'body' | 'query' | 'params';

/**
 * Valida body, query o params con una classe DTO (class-validator).
 * Uso:  router.post('/', validate(CreateDto, 'body'), controller)
 *
 * Nota: query e params arrivano sempre come stringhe. Nei DTO usa
 * @Type(() => Number) o @Type(() => Date) per convertirli.
 */
export function validate<T extends object>(dtoClass: new () => T, origin: Origin = 'body') {
  return async (req: TypedRequest<any, any, any>, res: Response, next: NextFunction) => {
    const data = plainToInstance(dtoClass, req[origin] ?? {});
    const errors = await classValidate(data);

    if (errors.length > 0) {
      next(new ValidationError(errors));
      return;
    }

    // in Express 5 req.query è in sola lettura: lo rendo scrivibile
    if (origin === 'query') {
      Object.defineProperty(req, 'query', { value: data, writable: true, configurable: true, enumerable: true });
    } else {
      req[origin] = data;
    }
    next();
  };
}
