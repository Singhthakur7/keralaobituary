import { initializeApp, getApps } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyBeTKQiN87_imBwpBskAgIta1IbPhauDyU',
  authDomain: 'gen-lang-client-0109570919.firebaseapp.com',
  databaseURL: 'https://gen-lang-client-0109570919-default-rtdb.firebaseio.com',
  projectId: 'gen-lang-client-0109570919',
  storageBucket: 'gen-lang-client-0109570919.firebasestorage.app',
  messagingSenderId: '1017626031190',
  appId: '1:1017626031190:web:faa69025048f34dd5d37f7',
};

export const firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const rtdb = getDatabase(firebaseApp);
