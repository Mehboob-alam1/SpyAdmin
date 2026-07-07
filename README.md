# Admin Panel - Spy App

Pannello di amministrazione web per la gestione di video e dati utenti.

## 🚀 Funzionalità

### Autenticazione
- Login admin con Firebase Authentication (Email/Password)
- Protezione delle rotte private
- Gestione sessione

### Gestione Video
- Upload video su Firebase Storage
- Visualizzazione di tutti i video caricati
- Eliminazione video (dal database e storage)
- Video player integrato

### Gestione Dati Utenti
- Visualizzazione lista utenti con statistiche
- Ricerca utenti per ID, nome o email
- Visualizzazione dettagliata dati utente:
  - Informazioni utente e metadata
  - SMS (ricevuti/inviati)
  - Chiamate (in arrivo/in uscita/perse)
  - Contatti
  - Immagini WhatsApp (con preview)
- Esportazione dati utente in formato JSON

## 📋 Prerequisiti

- Node.js 16+ e npm/yarn
- Account Firebase con:
  - Authentication abilitato
  - Realtime Database configurato
  - Storage configurato

## 🛠️ Installazione

1. Clona il repository e naviga nella directory:
```bash
cd spy-admin
```

2. Installa le dipendenze:
```bash
npm install
```

3. Configura Firebase:
   - Crea un file `.env` nella root del progetto
   - Copia il contenuto da `.env.example`
   - Inserisci le tue credenziali Firebase:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here
```

## 🚀 Avvio

Sviluppo:
```bash
npm run dev
```

L'app sarà disponibile su `http://localhost:3000`

Build per produzione:
```bash
npm run build
```

Preview build:
```bash
npm run preview
```

## 📁 Struttura Progetto

```
spy-admin/
├── src/
│   ├── components/
│   │   └── Layout.jsx          # Layout principale con sidebar
│   ├── pages/
│   │   ├── Login.jsx           # Pagina login
│   │   ├── Videos.jsx          # Gestione video
│   │   └── Users.jsx           # Gestione dati utenti
│   ├── services/
│   │   ├── authService.js      # Servizi autenticazione
│   │   ├── videoService.js     # Servizi gestione video
│   │   └── userDataService.js  # Servizi dati utenti
│   ├── config/
│   │   └── firebase.js         # Configurazione Firebase
│   ├── styles/
│   │   ├── index.css           # Stili globali
│   │   └── components.css      # Stili componenti
│   ├── App.jsx                 # Componente principale
│   └── main.jsx                # Entry point
├── .env                        # Variabili ambiente (da creare)
├── .env.example                # Template variabili ambiente
├── package.json
├── vite.config.js
└── README.md
```

## 🔐 Configurazione Firebase

### Realtime Database Rules

**Important:** The Android app must be allowed to write to `user_data/{userId}`. If writes are blocked (`".write": false`), the phone app cannot upload any data.

Copy the rules from `firebase/database.rules.json` into Firebase Console → Realtime Database → Rules:

```json
{
  "rules": {
    "user_data": {
      "$userId": {
        ".read": "auth != null",
        ".write": "auth != null && auth.uid == $userId"
      }
    },
    "app_visibility": {
      "$userId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    },
    "videos": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

- Phone users write only their own `user_data/{uid}` node (must be logged in with Google)
- Admins read all data and write `app_visibility` for hide/show

### Storage Rules

Copy from `firebase/storage.rules`. Gallery uploads go to `gallery/{userId}/`:

```javascript
match /gallery/{userId}/{allPaths=**} {
  allow read: if request.auth != null;
  allow write: if request.auth != null && request.auth.uid == userId;
}
```

## 📝 Note

- L'app richiede autenticazione Firebase per tutte le operazioni
- Assicurati di creare un account admin in Firebase Authentication
- I video vengono salvati in `storage/videos/`
- I dati utenti vengono letti da `user_data/{userId}/`

## 🎨 Tecnologie Utilizzate

- React 18
- React Router DOM
- Firebase (Authentication, Realtime Database, Storage)
- Vite
- Lucide React (icone)
- date-fns (formattazione date)

## 📄 Licenza

Questo progetto è privato.

