// Corso del catalogo dell'Academy
export type Corso = {
  id: string;
  titolo: string;
  descrizione: string;
  categoria: string;
  durataOre: number;
  obbligatorio: boolean;
  attivo: boolean; // un corso non attivo non si può più assegnare
};
