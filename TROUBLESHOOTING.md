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

