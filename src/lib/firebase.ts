import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

// Config comes from NEXT_PUBLIC_FIREBASE_* env vars (see .env.example).
// Firebase web config is public by design; access is controlled by Auth rules.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);

let cached: { app: FirebaseApp; auth: Auth } | null = null;

// Only call from the browser (inside effects or event handlers).
export function getFirebaseAuth(): Auth | null {
  if (!firebaseConfigured) return null;
  if (!cached) {
    const app = getApps()[0] ?? initializeApp(config as Required<typeof config>);
    cached = { app, auth: getAuth(app) };
  }
  return cached.auth;
}
