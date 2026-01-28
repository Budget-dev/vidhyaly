import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyAaLAjtY1_BdXkwzMsf2BnWWfsc3-vFFls",
  authDomain: "quizletpro-e8d44.firebaseapp.com",
  projectId: "quizletpro-e8d44",
  storageBucket: "quizletpro-e8d44.firebasestorage.app",
  messagingSenderId: "831780699175",
  appId: "1:831780699175:web:4011dfd39b729b9e352202",
  measurementId: "G-0NXDR09HBX"
};

interface FirebaseServices {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}

let firebaseServices: FirebaseServices | null = null;

export function getFirebaseServices(): FirebaseServices {
  if (firebaseServices) {
    return firebaseServices;
  }

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

  firebaseServices = {
    firebaseApp: app,
    auth: getAuth(app),
    firestore: getFirestore(app),
  };

  return firebaseServices;
}
