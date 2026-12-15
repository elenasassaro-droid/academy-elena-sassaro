import 'reflect-metadata';
import mongoose from 'mongoose';
import { config } from './config';
import userSrv from './api/user/user.service';
import { UserModel } from './api/user/user.model';
import { Ruolo } from './api/user/user.entity';
import { UserIdentityModel } from './lib/auth/local/user-identity.model';
import { CorsoModel } from './api/corso/corso.model';
import { AssegnazioneModel } from './api/assegnazione/assegnazione.model';

/**
 * Dati di prova:  npm run seed
 * Si può rilanciare quante volte vuoi: cancella e ricrea utenti di test, corsi e assegnazioni.
 * Gli altri utenti (quelli che ti sei registrata tu) restano.
 *
 * CREDENZIALI DI TEST (password per tutti: Password1!)
 *   Referente Academy: referente@academy.it
 *   Dipendenti:        mario.rossi@academy.it, giulia.verdi@academy.it, luca.neri@academy.it
 */
const PASSWORD = 'Password1!';

const UTENTI: { firstName: string; lastName: string; email: string; ruolo: Ruolo }[] = [
  { firstName: 'Laura', lastName: 'Bianchi', email: 'referente@academy.it', ruolo: 'Referente' },
  { firstName: 'Mario', lastName: 'Rossi', email: 'mario.rossi@academy.it', ruolo: 'Dipendente' },
  { firstName: 'Giulia', lastName: 'Verdi', email: 'giulia.verdi@academy.it', ruolo: 'Dipendente' },
  { firstName: 'Luca', lastName: 'Neri', email: 'luca.neri@academy.it', ruolo: 'Dipendente' },
];

const CORSI = [
  { titolo: 'Sicurezza sul lavoro - base', categoria: 'Sicurezza', durataOre: 4, obbligatorio: true, descrizione: 'Rischi generali e comportamenti corretti in ufficio.' },
  { titolo: 'Primo soccorso', categoria: 'Sicurezza', durataOre: 8, obbligatorio: false, descrizione: 'Gestione delle emergenze sanitarie in attesa dei soccorsi.' },
  { titolo: 'GDPR per tutti', categoria: 'Privacy', durataOre: 2, obbligatorio: true, descrizione: 'Principi del trattamento dei dati personali.' },
  { titolo: 'Excel avanzato', categoria: 'Informatica', durataOre: 6, obbligatorio: false, descrizione: 'Tabelle pivot, funzioni di ricerca e grafici.' },
  { titolo: 'Cybersecurity awareness', categoria: 'Informatica', durataOre: 3, obbligatorio: true, descrizione: 'Phishing, password sicure e buone pratiche.' },
  { titolo: 'Comunicazione efficace', categoria: 'Soft skills', durataOre: 5, obbligatorio: false, descrizione: 'Ascolto attivo e gestione delle riunioni.' },
  { titolo: 'Gestione del tempo', categoria: 'Soft skills', durataOre: 3, obbligatorio: false, descrizione: 'Priorità, pianificazione e strumenti.' },
  // corso NON attivo: non compare tra quelli assegnabili
  { titolo: 'Uso del fax', categoria: 'Informatica', durataOre: 1, obbligatorio: false, descrizione: 'Corso dismesso.', attivo: false },
];

/** Data spostata di n giorni rispetto a oggi (n negativo = nel passato) */
const giorni = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
};

async function seed() {
  await mongoose.connect(config.mongoUri);

  // 1) pulizia: assegnazioni, corsi e utenti di test (con le loro credenziali)
  await AssegnazioneModel.deleteMany({});
  await CorsoModel.deleteMany({});
  const vecchi = await UserModel.find({ email: { $in: UTENTI.map((u) => u.email) } });
  await UserIdentityModel.deleteMany({ user: { $in: vecchi.map((u) => u._id) } });
  await UserModel.deleteMany({ _id: { $in: vecchi.map((u) => u._id) } });

  // 2) utenti (userSrv.add salva anche la password criptata)
  for (const u of UTENTI) {
    await userSrv.add({ firstName: u.firstName, lastName: u.lastName, ruolo: u.ruolo }, { email: u.email, password: PASSWORD });
  }
  const mario = await UserModel.findOne({ email: 'mario.rossi@academy.it' });
  const giulia = await UserModel.findOne({ email: 'giulia.verdi@academy.it' });
  const luca = await UserModel.findOne({ email: 'luca.neri@academy.it' });

  // 3) corsi
  const corsi = await CorsoModel.insertMany(CORSI);
  const [sicurezza, primoSoccorso, gdpr, excel, cyber, comunicazione, tempo] = corsi;

  // 4) assegnazioni in tutti gli stati e in mesi diversi (per filtri e statistiche)
  // giorni(-90) = assegnato 90 giorni fa, ecc.
  await AssegnazioneModel.insertMany([
    // ---- Mario ----
    { dipendente: mario!._id, corso: sicurezza._id, dataAssegnazione: giorni(-90), dataScadenza: giorni(-60), stato: 'Completato', dataCompletamento: giorni(-70) },
    { dipendente: mario!._id, corso: gdpr._id, dataAssegnazione: giorni(-60), dataScadenza: giorni(-30), stato: 'Scaduto' },
    { dipendente: mario!._id, corso: excel._id, dataAssegnazione: giorni(-20), dataScadenza: giorni(20), stato: 'Assegnato' },
    { dipendente: mario!._id, corso: cyber._id, dataAssegnazione: giorni(-5), dataScadenza: giorni(7), stato: 'Assegnato' },
    { dipendente: mario!._id, corso: comunicazione._id, dataAssegnazione: giorni(-40), dataScadenza: giorni(10), stato: 'Annullato' },
    // ---- Giulia ----
    { dipendente: giulia!._id, corso: sicurezza._id, dataAssegnazione: giorni(-90), dataScadenza: giorni(-50), stato: 'Completato', dataCompletamento: giorni(-80) },
    { dipendente: giulia!._id, corso: gdpr._id, dataAssegnazione: giorni(-60), dataScadenza: giorni(-20), stato: 'Completato', dataCompletamento: giorni(-25) },
    { dipendente: giulia!._id, corso: primoSoccorso._id, dataAssegnazione: giorni(-30), dataScadenza: giorni(30), stato: 'Assegnato' },
    { dipendente: giulia!._id, corso: tempo._id, dataAssegnazione: giorni(-10), dataScadenza: giorni(45), stato: 'Completato', dataCompletamento: giorni(-2) },
    // ---- Luca ----
    { dipendente: luca!._id, corso: sicurezza._id, dataAssegnazione: giorni(-90), dataScadenza: giorni(-45), stato: 'Scaduto' },
    { dipendente: luca!._id, corso: cyber._id, dataAssegnazione: giorni(-30), dataScadenza: giorni(-3), stato: 'Scaduto' },
    { dipendente: luca!._id, corso: excel._id, dataAssegnazione: giorni(-20), dataScadenza: giorni(15), stato: 'Completato', dataCompletamento: giorni(-1) },
    { dipendente: luca!._id, corso: comunicazione._id, dataAssegnazione: giorni(-5), dataScadenza: giorni(60), stato: 'Assegnato' },
  ]);

  console.log('Seed completato. Password per tutti: ' + PASSWORD);
  UTENTI.forEach((u) => console.log(`  ${u.ruolo.padEnd(10)} ${u.email}`));
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
