// import { initializeApp } from 'firebase/app';
// import { getAuth } from 'firebase/auth';

// import { getFirestore } from 'firebase/firestore';

// const firebaseConfig = {
//   apiKey: 'AIzaSyBCgXklaY-408b-XYUjKe9rOG-x3eSilq0',
//   authDomain: 'quick-seat-f48d3.firebaseapp.com',
//   projectId: 'quick-seat-f48d3',
//   storageBucket: 'quick-seat-f48d3.firebasestorage.app',
//   messagingSenderId: '266011788125',
//   appId: '1:266011788125:web:d7201e050f1a080a889eb4',
//   measurementId: 'G-CG25KHTFZ1',
// };

// export const app = initializeApp(firebaseConfig);
// export const db = getFirestore(app);
// export const auth = getAuth(app);

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyBCgXklaY-408b-XYUjKe9rOG-x3eSilq0',
  authDomain: 'quick-seat-f48d3.firebaseapp.com',
  projectId: 'quick-seat-f48d3',
  storageBucket: 'quick-seat-f48d3.firebasestorage.app',
  messagingSenderId: '266011788125',
  appId: '1:266011788125:web:d7201e050f1a080a889eb4',
  measurementId: 'G-CG25KHTFZ1',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
