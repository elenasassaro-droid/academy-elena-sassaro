import { IsIn } from 'class-validator';
import { RegisterDto } from '../auth/auth.dto';
import { Ruolo, RUOLI } from './user.entity';

// Uguale alla registrazione (email, password, nome, cognome) + il ruolo.
export class CreateUserDto extends RegisterDto {
  @IsIn(RUOLI, { message: 'il ruolo deve essere Dipendente o Referente' })
  ruolo: Ruolo;
}
