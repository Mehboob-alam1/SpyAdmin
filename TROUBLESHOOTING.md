# Troubleshooting Guide

## Problemi con npm install

### Errore ECONNRESET / Problemi di rete

Se riscontri errori di connessione durante `npm install`, prova queste soluzioni:

#### Soluzione 1: Installazione con retry aumentati
```bash
npm install --fetch-retries=5 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000
```

#### Soluzione 2: Cambiare registry npm
```bash
npm config set registry https://registry.npmjs.org/
npm install
```

#### Soluzione 3: Usare yarn (alternativa a npm)
```bash
# Installa yarn se non l'hai già
npm install -g yarn

# Poi usa yarn invece di npm
yarn install
yarn dev
```

#### Soluzione 4: Pulire cache e riprovare
```bash
# Fix permessi cache (se necessario)
sudo chown -R $(whoami) ~/.npm

# Poi installa
npm install
```

### Errore "vite: command not found"

Questo errore appare se le dipendenze non sono installate. Esegui:
```bash
npm install
```

Poi potrai usare:
```bash
npm run dev
```

### Problemi di connessione Firebase

Se l'app non si connette a Firebase:

1. Verifica che il file `.env` esista e contenga le credenziali corrette
2. Controlla le regole Firebase (Database e Storage)
3. Verifica che l'autenticazione Email/Password sia abilitata in Firebase Console

### L'app Android non carica dati su Firebase

Se il pannello admin è vuoto o l'app telefono non invia SMS/chiamate/foto:

1. **Regole Database** — Apri Firebase Console → Realtime Database → Rules
   - `user_data/$userId` deve avere `.write": "auth != null && auth.uid == $userId"`
   - **NON** usare `".write": false` su `user_data` — blocca tutti gli upload dal telefono
   - Copia le regole complete da `firebase/database.rules.json` in questo progetto

2. **Regole Storage** — Firebase Console → Storage → Rules
   - Il telefono deve poter scrivere in `gallery/{userId}/`
   - Copia da `firebase/storage.rules`

3. **Utente loggato sul telefono** — L'app BushoRat deve essere aperta con Google Sign-In attivo

4. **Permessi Android** — SMS, chiamate, galleria e notifiche devono essere concessi sul telefono

5. **Percorso dati** — I dati nuovi vanno in `user_data/{userId}/`. Il pannello legge anche i vecchi percorsi (`users/`, `sms/`) come fallback.

6. **Verifica in Firebase Console** — Realtime Database → Data → controlla se esiste `user_data/{uid}` dopo aver aperto l'app sul telefono

### Porta già in uso

Se la porta 3000 è occupata:

1. Modifica `vite.config.js` e cambia la porta:
```javascript
server: {
  port: 3001, // o un'altra porta libera
}
```

2. Oppure usa:
```bash
npm run dev -- --port 3001
```

