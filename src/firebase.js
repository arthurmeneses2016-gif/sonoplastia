// Firebase modular SDK; nenhum módulo ou chamada do Google Apps Script.
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, setPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

// Usa apenas a identidade e o cadastro de membros do Firebase DEV já existente.
// Os dados operacionais da Sonoplastia usam coleções próprias: sonoplastia_v2_*.
export const firebaseConfig = {
  apiKey: 'AIzaSyCnTY0I0NlrPY4T600kszVuD9pHhakGfV7Q',
  authDomain: 'iasd-santo-agostinho-dev.firebaseapp.com',
  projectId: 'iasd-santo-agostinho-dev',
  storageBucket: 'iasd-santo-agostinho-dev.firebasestorage.app',
  messagingSenderId: '995763049686',
  appId: '1:995763049686:web:17ae14a5ed01d429a9e577'
};
export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const persistenceReady = setPersistence(auth, browserLocalPersistence);