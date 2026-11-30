# FloodLine

**Offline-first flood emergency assistant PWA powered by Firebase AI Logic hybrid inference** — built for the **#BuildHybridAI 2026** hackathon.

## The Problem

During urban flash floods and cyclones, cellular networks congest or fail right when families need calm, immediate, trustworthy guidance—whether water is entering the ground floor with an elderly relative, power has failed, phone battery is critically low, or a car stalls near a flooded underpass. Cloud-only AI tools stall or show error screens when connectivity drops, while ungrounded local models risk inventing unsafe electrical, medical, or rescue advice.

**FloodLine** solves this by combining **Firebase AI Logic hybrid inference**, **Firebase Remote Config**, **Firebase App Check**, a **bundled 25-item NDMA/SDMA-aligned safety checklist**, and a **cache-first Offline PWA shell** so users always get verified guidance—online, on-device, or completely offline in Airplane Mode.

---

## Three-Tier Hybrid Architecture (`src/lib/ai.ts`)

All Firebase AI Logic calls, Remote Config threshold checks, local Gemini Nano grounding, Tamil cloud translation, and deterministic fallbacks are isolated inside `src/lib/ai.ts` (with safe Firebase Web SDK initialization in `src/lib/firebase.ts`).

| Tier | Trigger Condition | Execution Engine | Telemetry Route | Grounding & Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1 — On-Device Fast Path** | `mode === 'do_now'` & `input.length <= max_on_device_chars` (default `160`) | Firebase AI Logic (`InferenceMode.ONLY_ON_DEVICE` offline / `InferenceMode.PREFER_ON_DEVICE` online) or Chrome built-in `LanguageModel` / `window.ai` | `ON_DEVICE` | Strict JSON output constrained to bundled checklist IDs (`C01`–`C25`) in `src/data/checklist.ts`. Never invents advice outside the list. |
| **Tier 2 — Cloud Path** | `mode === 'full_plan'` **OR** `input.length > max_on_device_chars` when online **OR** `English \| தமிழ்` translation | Firebase AI Logic (`InferenceMode.ONLY_IN_CLOUD` with `cloud_model_name`, default `gemini-2.5-flash`) | `CLOUD` | Generates structured 4-section Full Family Plans (`pack`, `contacts`, `during`, `after`) or cloud-only Tamil translation (cached per plan). Offline requests return a structured recovery prompt with 1-click offline Do-Now steps. |
| **Tier 3 — Zero-Crash Static Fallback** | Offline + no local Gemini Nano available (or local inference throws) | Deterministic keyword scorer in `src/lib/ai.ts` | `STATIC_FALLBACK` | Surfaces the top 3 situation-matched verified steps plus the complete categorized 25-line checklist. Never shows a dead error screen. |

### Firebase Services Used (Web SDK Only)

- **Firebase AI Logic (`firebase/ai`)**: `getAI(app, { backend: new GoogleAIBackend() })` with `InferenceMode.ONLY_ON_DEVICE`, `InferenceMode.PREFER_ON_DEVICE`, and `InferenceMode.ONLY_IN_CLOUD`.
- **Firebase Remote Config (`firebase/remote-config`)**: Dynamic routing and guidance parameters (`minimumFetchIntervalMillis: 60000` for live demos):
  - `max_on_device_chars`: `160`
  - `cloud_model_name`: `"gemini-2.5-flash"`
  - `guidance_version`: `"v1.0-ndma"`
  - `remote_checklist_override`: optional JSON array of extra verified safety lines merged at runtime.
- **Firebase App Check (`firebase/app-check`)**: `ReCaptchaV3Provider` when `VITE_FIREBASE_RECAPTCHA_SITE_KEY` is configured, plus `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true` in `import.meta.env.DEV`.

> **SDK Compliance:** FloodLine uses **only** the Firebase Web SDK (`firebase`). It does **not** import, install, or reference `@google/genai` or `GEMINI_API_KEY`.

---

## Setup & Local Development

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase Environment Variables (Optional for Preview Mode)

Copy `.env.example` to `.env` and fill in your Firebase Web App credentials from **Firebase Console → Project Settings → Your apps (Web)**:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY=""
VITE_FIREBASE_AUTH_DOMAIN=""
VITE_FIREBASE_PROJECT_ID=""
VITE_FIREBASE_STORAGE_BUCKET=""
VITE_FIREBASE_MESSAGING_SENDER_ID=""
VITE_FIREBASE_APP_ID=""
VITE_FIREBASE_RECAPTCHA_SITE_KEY=""
```

- **Graceful Preview Mode:** If `.env` is not configured yet, `src/lib/firebase.ts` safely exports `null` instances without crashing so the app immediately runs via Chrome's built-in Prompt API (when available), deterministic checklist matching, and curated preview templates.
- `.env` is excluded by `.gitignore` and never committed.

### 3. Run Locally & Run Tests

```bash
# Start development server on http://localhost:3000
npm run dev

# Run hybrid routing unit tests
npx tsx --test src/lib/ai.test.ts

# Type-check and build production bundle
npm run lint
npm run build
```

### 4. Verify Offline PWA Behavior

1. Build and serve (`npm run build && npm run preview`) or open `http://localhost:3000`.
2. Wait for `public/sw.js` to register in **Chrome DevTools → Application → Service Workers**.
3. Toggle **Offline** in DevTools Network tab (or enable Airplane Mode / click **Simulate Offline** in FloodLine's top bar).
4. Reload the page: the full app shell and 25-item verified safety checklist load offline.
5. Open the **Routing Inspector** drawer in the top bar to inspect live connectivity, Remote Config thresholds, route decisions, and measured latencies (`ms`).

---

## Honest Limits & Safety Disclosures

- **Guidance Aid Only — Not Emergency Dispatch:** FloodLine provides preparedness and response guidance grounded in NDMA/SDMA flood safety principles and is **not** a replacement for official emergency services. Always dial **112** (or local disaster helplines **1070 / 1077**) when anyone is in immediate danger.
- **Cloud-Only Tamil Translation & Full Family Plans:** Full 4-section Family Plans and **English | தமிழ்** translation run exclusively on the cloud path when online. Offline mode switches cleanly to local on-device steps and the bundled checklist.
- **Honest On-Device Privacy Scope:** On-device privacy applies only when inference actually executes locally in the user's browser (`ON_DEVICE` or `STATIC_FALLBACK`). Every request is transparently logged in the **Routing Inspector** so users can verify the exact execution route.

---

## AI Studio Disclosure

Parts of FloodLine's initial scaffolding, UI implementation, and test suite were developed using **Google AI Studio Build** and verified locally via TypeScript type checking, automated unit tests, and headless Chromium browser checks.

---

## License

Licensed under the **Apache License, Version 2.0**. See [`LICENSE`](./LICENSE) for full terms.
