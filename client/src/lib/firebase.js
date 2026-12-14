import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, deleteToken, isSupported } from 'firebase/messaging';

function getFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;

  if (!apiKey || !projectId || !messagingSenderId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId,
    appId
  };
}

export function isFirebasePushConfigured() {
  return Boolean(getFirebaseConfig() && import.meta.env.VITE_FIREBASE_VAPID_KEY);
}

export async function requestAndGetFcmToken() {
  const config = getFirebaseConfig();
  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (!config || !vapidKey) return null;

  const supported = await isSupported().catch(() => false);
  if (!supported || typeof Notification === 'undefined') return null;

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return null;

  const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
  const messaging = getMessaging(app);
  return getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
}

export async function revokeFcmToken() {
  const config = getFirebaseConfig();
  if (!config) return false;
  const supported = await isSupported().catch(() => false);
  if (!supported || getApps().length === 0) return false;
  const messaging = getMessaging(getApps()[0]);
  return deleteToken(messaging);
}
