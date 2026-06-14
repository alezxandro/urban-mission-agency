# Agenzia di Missioni Urbane

Progetto per il corso di Tecnologie Informatiche per il Web (TIW) - Traccia N°9  
**Studente:** Gheojan Alessandro  
**Matricola:** 247840  

---

## Introduzione
L'Agenzia di Missioni Urbane è una piattaforma web interattiva che trasforma la città in un terreno di gioco. L'applicazione permette agli utenti (Agenti) di esplorare il territorio creando sfide localizzate e accettando incarichi proposti da altri. Dimostrando il completamento delle missioni tramite prove fotografiche o testuali, gli agenti possono accumulare punti esperienza, sbloccare distintivi (badge) e scalare la classifica globale.

## Tecnologie Utilizzate

L'architettura del progetto è divisa in due macro-blocchi (Frontend e Backend), sviluppati con le seguenti tecnologie:

**Backend:**
- **Node.js & Express.js:** Per la creazione del server web e l'esposizione delle API RESTful.
- **TypeScript:** Utilizzato per garantire tipizzazione statica, maggiore sicurezza del codice e manutenibilità.
- **SQLite3:** Database relazionale leggero, ideale per le finalità accademiche del progetto.
- **Knex.js:** Query builder utilizzato per interagire con il database in modo sicuro (prevenzione SQL Injection) e per gestire lo storico delle migrazioni del database.
- **Multer:** Middleware Node.js per la gestione dell'upload di file via HTTP, usato per le prove fotografiche (vedi Livello 3).

**Frontend:**
- **Angular:** Framework utilizzato per la realizzazione della Single Page Application (SPA), garantendo un'architettura modulare basata su componenti, servizi e routing protetto.
- **MDBootstrap (Material Design for Bootstrap):** Libreria di componenti UI che unisce la solidità del grid system di Bootstrap con le linee guida del Material Design. Fornisce componenti pronti all'uso, permettendo di ottenere un'interfaccia moderna, responsiva e accattivante con grande efficienza nello sviluppo.

---

## Struttura Database (Schema Relazionale)

Il database SQLite3 è composto dalle seguenti tabelle principali:
- **`users`**: Memorizza le informazioni degli agenti (`id`, `username`, `password` hashata con bcrypt, `total_score`, `role`, `city`, `bio`).
- **`missions`**: Gestisce le sfide create dagli utenti (`id`, `title`, `description`, `reward_points`, `category`, `status`, `city`, `location_details`, `proof_type`, `creator_id` come FK).
- **`proofs`**: Collega gli utenti alle missioni completate/in corso (`id`, `proof_text`, `photo_path` per upload, `status` [accepted, submitted, approved, rejected], `user_id`, `mission_id`).
- **`user_badges`**: Tiene traccia dei trofei sbloccati dagli utenti (`id`, `user_id`, `badge_name`, `earned_at`).

---

## Endpoints API

### Autenticazione (`/api/auth`)
- `POST /api/auth/register` - Registra un nuovo utente.
- `POST /api/auth/login` - Effettua l'accesso e stabilisce la sessione.
- `POST /api/auth/logout` - Distrugge la sessione e pulisce i cookie.

### Missioni (`/api/missions`)
- `GET /api/missions` - Ritorna la lista delle missioni (supporta filtri `city`, `category`, `search`, `min_points`, `max_points`).
- `GET /api/missions/:id` - Dettaglio di una singola missione.
- `POST /api/missions` - Crea una nuova missione (Richiede Autenticazione).

### Prove (`/api/proofs`)
- `GET /api/proofs` - Ritorna le prove sottomesse (filtrabili per `mission_id` o `user_id`).
- `POST /api/proofs/accept` - Accetta una missione impostando lo stato in corso.
- `POST /api/proofs` - Invia una prova testuale o tramite file immagine (Multer).
- `PATCH /api/proofs/:id/status` - Approva o rifiuta una prova (solo creatore della missione o moderatore).

### Utenti (`/api/users`)
- `GET /api/users/me` - Profilo dell'utente autenticato.
- `PUT /api/users/me` - Aggiorna città e biografia del profilo.
- `GET /api/users/me/rank` - Posizione in classifica dell'utente corrente.
- `GET /api/users/me/badges` - Badge già sbloccati dall'utente corrente.
- `GET /api/users/leaderboard` - Classifica globale per punteggio.
- `GET /api/users/:id/profile` - Profilo pubblico di un altro agente (punteggio, città, badge).

### Badge (`/api/badges`)
- `GET /api/badges/progress` - Progresso verso i badge disponibili (obiettivo, valore attuale, completamento).

### Health check
- `GET /api/health` - Verifica che il backend sia attivo.

---

## Dettagli di Implementazione: State Pattern

Il ciclo di vita di ogni partecipazione è regolato tramite lo **State Pattern** sul backend, applicato allo **stato della prova** (`proofs.status`):

- **`NoProofState`**: l'agente non ha ancora interagito — può accettare la missione.
- **`AcceptedState`**: incarico accettato — può inviare la prova testuale/fotografica.
- **`SubmittedState`**: prova inviata — il creatore o un moderatore può approvarla o rifiutarla.
- **`ApprovedState`**: missione completata per quell'agente — nessuna ulteriore azione.
- **`RejectedState`**: prova rifiutata — l'agente può accettare nuovamente e riprovare.

La **missione** mantiene solo uno stato globale di bacheca: `available` (aperta a nuovi partecipanti) o `closed` (non accetta nuove accettazioni). Più agenti possono completare la stessa missione in parallelo, ciascuno con la propria prova.

---

## Sicurezza
- **Password Hashing**: Le password sono protette nel database tramite hashing `bcrypt` con 10 salt rounds.
- **Sessioni protette**: Cookie di sessione con attributi `httpOnly` attivi per mitigare attacchi XSS.
- **SQL Injection Prevention**: L'interazione con il database avviene unicamente tramite Knex.js che implementa internamente il query binding parametrico.
- **Validazione MIME e Size Limit**: Multer blocca file superiori ai 5MB o formati non grafici per impedire l'upload di file malevoli sul server.

---

## Livelli Coperti

Questo progetto copre pienamente i seguenti livelli di requisiti accademici previsti nella traccia:

### Livello 1: Funzionalità Base e Architettura
Il sistema implementa le funzionalità CRUD fondamentali. L'applicazione permette agli utenti di:
- Registrarsi e accedere in modo sicuro.
- Creare una missione specificando titolo, descrizione, luogo indicativo e punteggio di ricompensa.
- Visualizzare la lista delle missioni disponibili sul territorio.
- Accettare formalmente una missione.
- Inviare una prova di completamento (testuale o fotografica).
- Monitorare le missioni completate e il proprio punteggio totale.

### Livello 2: Gamification, Sicurezza e Pattern Architetturali
Sono state implementate logiche di business avanzate e un controllo degli accessi robusto:
- **Autenticazione a Sessioni:** Gestione sicura degli accessi tramite sessioni server-side (cookie) senza memorizzazione di dati sensibili nel frontend.
- **State Pattern:** Implementazione del pattern comportamentale lato backend per gestire gli stati della prova (Accettata, Inviata, Approvata, Rifiutata) e i relativi permessi di azione.
- **Categorie e Filtri:** Classificazione delle missioni (es. esplorazione, cultura, fotografia) con filtri per categoria, città e intervallo di punteggio.
- **Moderazione e Workflow:** Il creatore della missione o i moderatori del sistema possono visionare le prove sottomesse e deciderne lo stato (approvata o rifiutata).
- **Leaderboard e Badge:** Presenza di una classifica globale basata sui punti esperienza e di un sistema di trofei (badge) che si sbloccano al raggiungimento di specifici obiettivi (es. "Prima Missione Completata").

### Livello 3: Estensione Multimediale
Come estensione significativa del progetto, è stata implementata la gestione delle prove fotografiche tramite **Multer**. Il middleware intercetta richieste `multipart/form-data` sulla route `POST /api/proofs`, valida tipo MIME e dimensione (max 5 MB), salva l'immagine in `uploads/` con nome univoco e memorizza il percorso in `proofs.photo_path`. Le immagini vengono poi servite staticamente dal backend e visualizzate nel frontend.

---

## Istruzioni per l'Installazione e l'Avvio

### Prerequisiti
- **Node.js** ≥ 20.19, ≥ 22.12 (ramo 22.x) oppure ≥ 24.0 — richiesto da Angular CLI 21 (requisito più restrittivo del progetto; Express 5 richiede almeno Node 18).
- **npm** ≥ 8 (consigliato ≥ 10).
- **Angular CLI** ≥ 21 — installazione globale opzionale (`npm install -g @angular/cli@21`); il frontend include già la CLI locale tra le devDependencies, quindi è sufficiente `npm start` dopo `npm install`.

### Avvio del Database e del Backend
1. Aprire il terminale nella cartella root del backend.
2. Installare le dipendenze:
   ```bash
   npm install
   ```
3. Eseguire le migrazioni per generare il database SQLite e le relative tabelle:
   ```bash
   npm run migrate:latest
   ```
4. Popolare il database con gli utenti e le missioni di test:
   ```bash
   npm run seed
   ```
5. Avviare il server di sviluppo:
   ```bash
   npm run dev
   ```
   Il server sarà in ascolto su `http://localhost:3000`.

### Avvio del Frontend
1. Aprire un nuovo terminale nella cartella del frontend.
2. Installare le dipendenze:
   ```bash
   npm install
   ```
3. Avviare l'applicazione Angular:
   ```bash
   npm start
   ```
   L'applicazione sarà accessibile all'indirizzo `http://localhost:4200`.

---

## Credenziali di Test
È possibile testare direttamente il sistema utilizzando il seguente account pre-esistente (se il database è stato popolato), altrimenti procedere con una nuova registrazione dalla Landing Page:
- **Username:** `admin`
- **Password:** `password123`
- **Ruolo:** moderatore (può approvare/rifiutare prove di missioni create da altri utenti)
