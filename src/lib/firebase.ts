import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAI, GoogleAIBackend, type AI } from 'firebase/ai';
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  type AppCheck,
} from 'firebase/app-check';
import { getRemoteConfig, type RemoteConfig } from 'firebase/remote-config';

export interface RemoteConfigDefaults {
  max_on_device_chars: number;
  cloud_model_name: string;
  guidance_version: string;
  remote_checklist_override: string;
}

export const DEFAULT_REMOTE_CONFIG: RemoteConfigDefaults = {
  max_on_device_chars: 160,
  cloud_model_name: 'gemini-2.5-flash',
  guidance_version: 'v1.0-ndma',
  remote_checklist_override: '',
};

const env: Record<string, string | boolean | undefined> =
  (import.meta as unknown as { env?: Record<string, string | boolean | undefined> }).env ?? {};

const firebaseConfig = {
  apiKey: typeof env.VITE_FIREBASE_API_KEY === 'string' ? env.VITE_FIREBASE_API_KEY.trim() : '',
  authDomain:
    typeof env.VITE_FIREBASE_AUTH_DOMAIN === 'string' ? env.VITE_FIREBASE_AUTH_DOMAIN.trim() : '',
  projectId:
    typeof env.VITE_FIREBASE_PROJECT_ID === 'string' ? env.VITE_FIREBASE_PROJECT_ID.trim() : '',
  storageBucket:
    typeof env.VITE_FIREBASE_STORAGE_BUCKET === 'string'
      ? env.VITE_FIREBASE_STORAGE_BUCKET.trim()
      : '',
  messagingSenderId:
    typeof env.VITE_FIREBASE_MESSAGING_SENDER_ID === 'string'
      ? env.VITE_FIREBASE_MESSAGING_SENDER_ID.trim()
      : '',
  appId: typeof env.VITE_FIREBASE_APP_ID === 'string' ? env.VITE_FIREBASE_APP_ID.trim() : '',
};

const recaptchaSiteKey =
  typeof env.VITE_FIREBASE_RECAPTCHA_SITE_KEY === 'string'
    ? env.VITE_FIREBASE_RECAPTCHA_SITE_KEY.trim()
    : '';

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);

let firebaseApp: FirebaseApp | null = null;
let appCheck: AppCheck | null = null;
let remoteConfig: RemoteConfig | null = null;
let firebaseAI: AI | null = null;

if (isFirebaseConfigured && typeof window !== 'undefined') {
  try {
    firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

    // Enable Firebase App Check debug token in dev mode when testing locally
    if (env.DEV && typeof self !== 'undefined') {
      (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN =
        true;
    }

    if (recaptchaSiteKey) {
      appCheck = initializeAppCheck(firebaseApp, {
        provider: new ReCaptchaV3Provider(recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    }

    remoteConfig = getRemoteConfig(firebaseApp);
    remoteConfig.settings = {
      minimumFetchIntervalMillis: 60000,
      fetchTimeoutMillis: 10000,
    };
    remoteConfig.defaultConfig = {
      max_on_device_chars: DEFAULT_REMOTE_CONFIG.max_on_device_chars,
      cloud_model_name: DEFAULT_REMOTE_CONFIG.cloud_model_name,
      guidance_version: DEFAULT_REMOTE_CONFIG.guidance_version,
      remote_checklist_override: DEFAULT_REMOTE_CONFIG.remote_checklist_override,
    };

    firebaseAI = getAI(firebaseApp, { backend: new GoogleAIBackend() });
  } catch (error) {
    console.warn('[FloodLine] Firebase initialization skipped safely:', error);
    firebaseApp = null;
    appCheck = null;
    remoteConfig = null;
    firebaseAI = null;
  }
}

export { firebaseApp, appCheck, remoteConfig, firebaseAI };
