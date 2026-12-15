import { Type } from 'class-transformer';
import { IsDate, IsIn, IsMongoId, IsOptional, IsString } from 'class-validator';
import { STATI, StatoAssegnazione } from './assegnazione.entity';

export class CreateAssegnazioneDto {
  @IsMongoId({ message: "l'assegnazione deve essere associata a un corso" })
  corso: string;

  @IsMongoId({ message: "l'assegnazione deve essere associata a un dipendente" })
  dipendente: string;

  // facoltativa: se manca è oggi
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dataAssegnazione?: Date;

  @Type(() => Date)
  @IsDate({ message: 'la data di scadenza è obbligatoria' })
  dataScadenza: Date;
}

// In modifica si cambiano solo le date (corso e dipendente restano quelli)
export class UpdateAssegnazioneDto {
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dataAssegnazione?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dataScadenza?: Date;
}

// Filtri: /api/assegnazioni-corsi?stato=&categoria=&corso=&dipendente=&scadenzaEntro=
export class ListAssegnazioniQueryDto {
  @IsOptional()
  @IsIn(STATI, { message: 'stato non valido' })
  stato?: StatoAssegnazione;

  @IsOptional()
  @IsString()
  categoria?: string;

  @IsOptional()
  @IsMongoId()
  corso?: string;

  // usato solo se chi chiede è un Referente
  @IsOptional()
  @IsMongoId()
  dipendente?: string;

  // corsi che scadono entro questa data
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scadenzaEntro?: Date;
}
