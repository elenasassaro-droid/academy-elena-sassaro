import { IsMongoId } from 'class-validator';

// Per le rotte tipo /:id  ->  validate(IdParams, 'params')
export class IdParams {
  @IsMongoId()
  id: string;
}
