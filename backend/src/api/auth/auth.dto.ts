import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';

// Almeno 8 caratteri, 1 maiuscola, 1 minuscola, 1 numero, 1 simbolo.
// Se la consegna chiede regole diverse, cambia solo questa regex.
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const PASSWORD_MESSAGE = 'la password deve avere almeno 8 caratteri, una maiuscola, una minuscola, un numero e un simbolo';

export class RegisterDto {
  @IsEmail()
  email: string;

  @Matches(PASSWORD_REGEX, { message: PASSWORD_MESSAGE })
  password: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
