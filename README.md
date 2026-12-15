# Academy aziendale – gestione dei percorsi formativi

Simulazione d'esame Full Stack di **Elena Sassaro**.

Applicazione web per gestire la formazione interna di un'azienda:

- il **Referente Academy** gestisce il catalogo dei corsi, li assegna ai dipendenti,
  segue lo stato delle assegnazioni e consulta le statistiche per mese e categoria;
- il **Dipendente** vede i corsi che gli sono stati assegnati, con scadenza e stato,
  e li segna come completati.

Gli stati di un'assegnazione sono **Assegnato, Completato, Scaduto, Annullato**.
Un'assegnazione diventa *Scaduta* da sola quando passa la data di scadenza.

## Tecnologie

| Parte | Tecnologie |
| --- | --- |
| Frontend (CSR) | Angular 21 (componenti standalone, signals, reactive forms), Bootstrap 5 |
| Backend (REST) | Node.js, Express 5, TypeScript, class-validator (validazione dei dati) |
| Autenticazione | Passport (local + JWT), password cifrate con bcrypt |
| Database | MongoDB Atlas con Mongoose |
| Test delle API | Postman |

## Struttura delle cartelle

```
backend/
├── src/
│   ├── api/            una cartella per risorsa: auth, user, corso, assegnazione, statistiche
│   │                   (entity, model, dto, service, controller, router)
│   ├── errors/         errori personalizzati e risposte JSON (400, 404, 500)
│   ├── lib/            middleware: autenticazione, ruoli, validazione
│   ├── seed.ts         dati di prova
│   └── index.ts        avvio del server
└── postman/            collection Postman da importare
frontend/src/app/
├── components/         main-layout, sidebar, modal
├── pages/              una cartella per pagina
├── services/           chiamate HTTP al backend
├── models/             tipi TypeScript
├── guards/             protezione delle pagine (login e ruolo)
├── interceptors/       aggiunge il token a ogni richiesta
└── utils/              validatori e funzioni di supporto
```

## Come avviarlo in locale

Serve **Node.js 20** o più recente.

### 1. Backend

```bash
cd backend
npm install
```

Copia `backend/.env.example` in un nuovo file `backend/.env` e metti i tuoi valori:

| Variabile | A cosa serve |
| --- | --- |
| `PORT` | porta del server (3000) |
| `MONGO_URI` | stringa di connessione di MongoDB Atlas, con il database `academy` alla fine |
| `JWT_SECRET` | una stringa lunga e casuale per firmare i token |
| `JWT_EXPIRES_IN` | durata del login (es. `8h`) |

Il file `.env` contiene password, quindi **non va su GitHub**: è già escluso nel `.gitignore`.

Poi carica i dati di prova e avvia il server:

```bash
npm run seed     # cancella e ricrea utenti di prova, corsi e assegnazioni
npm run dev      # API su http://localhost:3000/api
```

### 2. Frontend

In un secondo terminale:

```bash
cd frontend
npm install
npm start        # sito su http://localhost:4200
```

Le chiamate a `/api` passano al backend grazie a `proxy.conf.json`.

## Credenziali di test

Create da `npm run seed`. La password è uguale per tutti: **`Password1!`**

| Ruolo | Email | Nome |
| --- | --- | --- |
| Referente Academy | referente@academy.it | Laura Bianchi |
| Dipendente | mario.rossi@academy.it | Mario Rossi |
| Dipendente | giulia.verdi@academy.it | Giulia Verdi |
| Dipendente | luca.neri@academy.it | Luca Neri |

Chi si registra dal sito diventa **Dipendente**. Un Referente può creare altri utenti,
anche Referenti, con `POST /api/users`.

Ogni scheda del browser ha il suo login: puoi aprire il Referente in una scheda
e un Dipendente in un'altra.

## API principali

Tutte le rotte iniziano con `/api`. Tranne login e registrazione, vogliono l'header
`Authorization: Bearer <token>`.

| Metodo e rotta | Chi | Cosa fa |
| --- | --- | --- |
| `POST /register` · `POST /login` | tutti | registrazione e login (restituisce il token) |
| `GET /users/me` | loggati | utente collegato |
| `GET /users/dipendenti` · `POST /users` | Referente | elenco dipendenti · nuovo utente con ruolo |
| `GET/POST /corsi` · `GET/PUT/DELETE /corsi/:id` | Referente | catalogo corsi (filtri `categoria`, `attivo`) |
| `PUT /corsi/:id/disattiva` | Referente | disattiva un corso |
| `GET /assegnazioni-corsi` · `GET /assegnazioni-corsi/:id` | tutti | elenco e dettaglio (il Dipendente vede solo le sue); filtri `stato`, `categoria`, `corso`, `dipendente`, `scadenzaEntro` |
| `POST /assegnazioni-corsi` · `PUT /assegnazioni-corsi/:id` | Referente | crea un'assegnazione · modifica le date |
| `PUT /assegnazioni-corsi/:id/completa` | tutti | segna come completata |
| `PUT /assegnazioni-corsi/:id/annulla` · `DELETE /assegnazioni-corsi/:id` | Referente | annulla · elimina |
| `GET /statistiche/academy` | Referente | statistiche per mese e categoria; filtri `mese` (yyyy-MM), `categoria`, `dipendente` |

Errori: **400** dati non validi o operazione non consentita, **401** senza login,
**403** ruolo non autorizzato, **404** risorsa non trovata.

## Test con Postman

1. Avvia il backend.
2. In Postman premi **Import** e trascina il file `backend/postman/academy.postman_collection.json`.
3. Apri la collection **Academy API** ed esegui prima **Auth → Login Referente**:
   il token si salva da solo nella variabile `{{token}}` e lo usano tutte le altre richieste.
4. Per provare come Dipendente esegui **Login Dipendente (Mario)**.

Nella stessa cartella c'è `simulazione-esame-rest.postman_collection.json`, una sequenza
già pronta di test (completa, annulla, filtri, statistiche, errori 400/401/403) che alla
fine cancella i dati di prova. Si esegue con **Run collection**.
