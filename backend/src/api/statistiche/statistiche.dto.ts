import { IsMongoId, IsOptional, IsString, Matches } from 'class-validator';

// /api/statistiche/academy?mese=2026-05&categoria=Sicurezza&dipendente=<id>
// Il mese è quello della data di assegnazione.
export class StatisticheQueryDto {
  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'il mese deve avere il formato yyyy-MM (es. 2026-05)' })
  mese?: string;

  @IsOptional()
  @IsString()
  categoria?: string;

  @IsOptional()
  @IsMongoId()
  dipendente?: string;
}

// Una riga del riepilogo (come nell'esempio della traccia)
export type RigaStatistica = {
  mese: string;
  categoria: string;
  numeroAssegnazioni: number;
  numeroCompletamenti: number;
  percentualeCompletamento: number;
};
