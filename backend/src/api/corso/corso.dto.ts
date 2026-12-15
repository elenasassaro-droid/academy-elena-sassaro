import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreateCorsoDto {
  @IsString()
  @IsNotEmpty({ message: 'il titolo è obbligatorio' })
  titolo: string;

  @IsOptional()
  @IsString()
  descrizione?: string;

  @IsString()
  @IsNotEmpty({ message: 'la categoria è obbligatoria' })
  categoria: string;

  @IsNumber()
  @IsPositive({ message: 'la durata deve essere maggiore di zero' })
  durataOre: number;

  @IsOptional()
  @IsBoolean()
  obbligatorio?: boolean;

  @IsOptional()
  @IsBoolean()
  attivo?: boolean;
}

// Modifica parziale: tutti i campi facoltativi, stesse regole
export class UpdateCorsoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'il titolo è obbligatorio' })
  titolo?: string;

  @IsOptional()
  @IsString()
  descrizione?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'la categoria è obbligatoria' })
  categoria?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive({ message: 'la durata deve essere maggiore di zero' })
  durataOre?: number;

  @IsOptional()
  @IsBoolean()
  obbligatorio?: boolean;

  @IsOptional()
  @IsBoolean()
  attivo?: boolean;
}

// Filtri: /api/corsi?categoria=Sicurezza&attivo=true
export class ListCorsiQueryDto {
  @IsOptional()
  @IsString()
  categoria?: string;

  // in query arriva la stringa "true"/"false": la trasformo in booleano
  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  attivo?: boolean;
}
