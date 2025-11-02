import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCzKeMAThXHYNBEIGKMNPr01LSquD9GMtY",
  authDomain: "phisinig.firebaseapp.com",
  databaseURL: "https://phisinig-default-rtdb.firebaseio.com",
  projectId: "phisinig",
  storageBucket: "phisinig.appspot.com",
  messagingSenderId: "926392786310",
  appId: "1:926392786310:web:5813a3d5b4aa271880e007",
  measurementId: "G-PY3NJHTYYE"
};

// Initialize Firebase
let app;
let auth;
let database;
let storage;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  database = getDatabase(app);
  storage = getStorage(app);
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Firebase initialization error:', error);
}

export { auth, database, storage };

