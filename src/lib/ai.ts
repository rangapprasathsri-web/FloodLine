import {
  getGenerativeModel,
  InferenceMode,
  InferenceSource,
} from 'firebase/ai';
import {
  fetchAndActivate,
  getNumber,
  getString,
} from 'firebase/remote-config';
import {
  BUNDLED_CHECKLIST,
  mergeRemoteChecklist,
  type ChecklistCategory,
  type ChecklistItem,
} from '../data/checklist';
import {
  DEFAULT_REMOTE_CONFIG,
  firebaseAI,
  isFirebaseConfigured,
  remoteConfig,
  type RemoteConfigDefaults,
} from './firebase';

export type GuidanceMode = 'do_now' | 'full_plan';
export type RouteKind = 'ON_DEVICE' | 'CLOUD' | 'STATIC_FALLBACK';

export interface TelemetryEntry {
  id: string;
  timestamp: string;
  connectivity: 'Online' | 'Offline';
  route: RouteKind;
  reason: string;
  source: string;
  latencyMs: number;
  inputChars: number;
  thresholdChars: number;
}

export interface RemoteConfigSnapshot extends RemoteConfigDefaults {
  configSource: 'remote' | 'default';
  firebaseConfigured: boolean;
  lastFetchedAt: string | null;
}

export interface DoNowStep {
  step: string;
  sourceId: string;
  category: ChecklistCategory;
}

export interface FullFamilyPlan {
  pack: string[];
  contacts: string[];
  during: string[];
  after: string[];
}

export type FloodGuidanceResult =
  | {
      kind: 'do_now';
      steps: DoNowStep[];
      telemetry: TelemetryEntry;
      checklist: ChecklistItem[];
      groundedInChecklist: true;
    }
  | {
      kind: 'full_plan';
      plan: FullFamilyPlan;
      telemetry: TelemetryEntry;
      isPreviewTemplate: boolean;
    }
  | {
      kind: 'requires_online';
      requiresOnline: true;
      message: string;
    }
  | {
      kind: 'static_fallback';
      steps: DoNowStep[];
      checklist: ChecklistItem[];
      telemetry: TelemetryEntry;
      offlineMode: boolean;
    };

export interface TranslateTamilResult {
  translatedPlan: FullFamilyPlan;
  telemetry: TelemetryEntry;
  isPreviewTranslation: boolean;
}

export interface RunGuidanceOptions {
  simulateOffline?: boolean;
  overrideConfig?: Partial<RemoteConfigDefaults>;
  /** Optional dependency injection for unit testing */
  forceNavigatorOnline?: boolean;
  /** Optional dependency injection for unit testing */
  localModelRunner?: (prompt: string, systemPrompt: string) => Promise<string>;
}

interface ChromeLanguageModelSession {
  prompt: (input: string) => Promise<string>;
  destroy?: () => void;
}

interface ChromeLanguageModelAPI {
  availability?: () => Promise<string>;
  capabilities?: () => Promise<{ available?: string }>;
  create: (options?: {
    systemPrompt?: string;
    initialPrompts?: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  }) => Promise<ChromeLanguageModelSession>;
}

let cachedRemoteConfig: RemoteConfigSnapshot = {
  ...DEFAULT_REMOTE_CONFIG,
  configSource: 'default',
  firebaseConfigured: isFirebaseConfigured,
  lastFetchedAt: null,
};

function createEntryId(): string {
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function nowTimestamp(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function measureLatencyMs(startedAt: number): number {
  const elapsed =
    (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt;
  return Math.max(1, Math.round(elapsed));
}

export function getEffectiveOnline(options?: {
  simulateOffline?: boolean;
  forceNavigatorOnline?: boolean;
}): boolean {
  if (options?.simulateOffline) {
    return false;
  }
  if (typeof options?.forceNavigatorOnline === 'boolean') {
    return options.forceNavigatorOnline;
  }
  if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
    return navigator.onLine;
  }
  return true;
}

export function getActiveRemoteConfig(): RemoteConfigSnapshot {
  return { ...cachedRemoteConfig };
}

export async function fetchRemoteConfigSafe(
  simulateOffline = false,
): Promise<RemoteConfigSnapshot> {
  const isOnline = getEffectiveOnline({ simulateOffline });
  if (!remoteConfig || !isOnline) {
    return getActiveRemoteConfig();
  }

  try {
    await fetchAndActivate(remoteConfig);
    const maxChars = getNumber(remoteConfig, 'max_on_device_chars');
    const cloudModel = getString(remoteConfig, 'cloud_model_name');
    const guidanceVersion = getString(remoteConfig, 'guidance_version');
    const checklistOverride = getString(remoteConfig, 'remote_checklist_override');

    cachedRemoteConfig = {
      max_on_device_chars:
        Number.isFinite(maxChars) && maxChars > 0
          ? maxChars
          : DEFAULT_REMOTE_CONFIG.max_on_device_chars,
      cloud_model_name: cloudModel || DEFAULT_REMOTE_CONFIG.cloud_model_name,
      guidance_version: guidanceVersion || DEFAULT_REMOTE_CONFIG.guidance_version,
      remote_checklist_override: checklistOverride || '',
      configSource: 'remote',
      firebaseConfigured: isFirebaseConfigured,
      lastFetchedAt: nowTimestamp(),
    };
  } catch {
    // Keep defaults or last fetched values silently so offline/preview never breaks
  }

  return getActiveRemoteConfig();
}

export function getChecklistForConfig(config: RemoteConfigDefaults): ChecklistItem[] {
  return mergeRemoteChecklist(BUNDLED_CHECKLIST, config.remote_checklist_override);
}

/**
 * Check whether browser-native Chrome Prompt API (Gemini Nano) is available.
 */
function getBrowserPromptAPI(): ChromeLanguageModelAPI | null {
  if (typeof globalThis === 'undefined') return null;

  const globalObj = globalThis as unknown as {
    LanguageModel?: ChromeLanguageModelAPI;
    ai?: { languageModel?: ChromeLanguageModelAPI };
  };

  if (globalObj.LanguageModel && typeof globalObj.LanguageModel.create === 'function') {
    return globalObj.LanguageModel;
  }
  if (
    globalObj.ai?.languageModel &&
    typeof globalObj.ai.languageModel.create === 'function'
  ) {
    return globalObj.ai.languageModel;
  }
  return null;
}

export async function checkLocalGeminiNanoAvailability(): Promise<{
  available: boolean;
  label: string;
}> {
  const api = getBrowserPromptAPI();
  if (!api) {
    return {
      available: false,
      label: isFirebaseConfigured ? 'Checking via Firebase AI Logic' : 'Unavailable in this browser',
    };
  }

  try {
    if (typeof api.availability === 'function') {
      const status = await api.availability();
      if (status === 'available' || status === 'readily') {
        return { available: true, label: 'Gemini Nano Ready' };
      }
      if (status === 'downloadable' || status === 'downloading' || status === 'after-download') {
        return { available: false, label: `Gemini Nano (${status})` };
      }
      return { available: false, label: 'Gemini Nano Unavailable' };
    }

    if (typeof api.capabilities === 'function') {
      const caps = await api.capabilities();
      if (caps?.available === 'readily' || caps?.available === 'available') {
        return { available: true, label: 'Gemini Nano Ready' };
      }
    }
  } catch {
    return { available: false, label: 'Unavailable' };
  }

  return { available: false, label: 'Unavailable' };
}

/**
 * Strict, token-compact grounding prompt constraining Gemini Nano & Cloud Do-Now to bundled checklist IDs.
 * Compact phrasing ensures all 25 IDs stay well inside Gemini Nano's on-device context window.
 */
export function buildGroundedDoNowSystemPrompt(checklist: ChecklistItem[]): string {
  const catalog = checklist
    .map((item) => {
      const firstClause = item.text.split(/[;—]/)[0].trim();
      const compact =
        firstClause.length > 90 ? `${firstClause.slice(0, 87).trimEnd()}...` : firstClause;
      return `${item.id}: ${compact}`;
    })
    .join('\n');

  return [
    'You are FloodLine, a flood safety assistant.',
    'Pick and adapt ONLY 3 urgent steps from the checklist IDs below for the user situation.',
    'Do NOT invent medical, electrical, or rescue advice outside the list.',
    'Output strictly valid JSON array of 3 items: [{"step":"...","sourceId":"C04"}]',
    'CHECKLIST:',
    catalog,
  ].join('\n');
}

/**
 * Safely parse JSON arrays from local or cloud model output, stripping markdown code fences if present.
 */
export function parseDoNowStepsJson(
  rawText: string,
  checklist: ChecklistItem[],
): DoNowStep[] | null {
  if (!rawText || typeof rawText !== 'string') return null;

  const trimmed = rawText.trim();
  const candidates: string[] = [trimmed];

  // Extract fenced JSON blocks (```json ... ``` or ``` ... ```)
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    candidates.push(fenceMatch[1].trim());
  }

  // Fallback regex extracting the first JSON array bracket span
  const arrayMatch = trimmed.match(/\[[\s\S]*\]/);
  if (arrayMatch && arrayMatch[0]) {
    candidates.push(arrayMatch[0].trim());
  }

  const byId = new Map(checklist.map((item) => [item.id.toUpperCase(), item]));

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (!Array.isArray(parsed)) continue;

      const validSteps: DoNowStep[] = [];
      const seenIds = new Set<string>();

      for (const entry of parsed) {
        if (!entry || typeof entry !== 'object') continue;
        const rawStep = typeof entry.step === 'string' ? entry.step.trim() : '';
        const rawId = typeof entry.sourceId === 'string' ? entry.sourceId.trim().toUpperCase() : '';
        const matchedChecklistItem = byId.get(rawId);

        if (!rawStep || !matchedChecklistItem || seenIds.has(matchedChecklistItem.id)) {
          continue;
        }

        seenIds.add(matchedChecklistItem.id);
        validSteps.push({
          step: rawStep,
          sourceId: matchedChecklistItem.id,
          category: matchedChecklistItem.category,
        });

        if (validSteps.length === 3) break;
      }

      if (validSteps.length === 3) {
        return validSteps;
      }
    } catch {
      // Try next candidate
    }
  }

  return null;
}

export function parseFullPlanJson(rawText: string): FullFamilyPlan | null {
  if (!rawText || typeof rawText !== 'string') return null;

  const trimmed = rawText.trim();
  const candidates: string[] = [trimmed];

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    candidates.push(fenceMatch[1].trim());
  }

  const objectMatch = trimmed.match(/\{[\s\S]*\}/);
  if (objectMatch && objectMatch[0]) {
    candidates.push(objectMatch[0].trim());
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as Record<string, unknown>;
      const pack = Array.isArray(parsed.pack)
        ? parsed.pack.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];
      const contacts = Array.isArray(parsed.contacts)
        ? parsed.contacts.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];
      const during = Array.isArray(parsed.during)
        ? parsed.during.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];
      const after = Array.isArray(parsed.after)
        ? parsed.after.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];

      if (pack.length > 0 && contacts.length > 0 && during.length > 0 && after.length > 0) {
        return { pack, contacts, during, after };
      }
    } catch {
      // Try next candidate
    }
  }

  return null;
}

/**
 * Deterministic keyword-matching scorer against the verified checklist items.
 */
export function scoreChecklistForSituation(
  input: string,
  checklist: ChecklistItem[] = BUNDLED_CHECKLIST,
): DoNowStep[] {
  const normalized = input.toLowerCase();
  const tokens = normalized
    .replace(/[^a-z0-9%\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1);

  const scored = checklist.map((item, idx) => {
    let score = item.priorityWeight * 0.25;

    for (const kw of item.keywords) {
      const lowerKw = kw.toLowerCase();
      if (lowerKw.includes(' ')) {
        if (normalized.includes(lowerKw)) {
          score += 14;
        }
      } else if (tokens.includes(lowerKw)) {
        score += 9;
      } else if (lowerKw.length >= 4 && normalized.includes(lowerKw)) {
        score += 5;
      }
    }

    // Specific high-stakes life-safety boosts for common flood combinations
    if (
      (normalized.includes('elderly') ||
        normalized.includes('mother') ||
        normalized.includes('father') ||
        normalized.includes('senior')) &&
      item.id === 'C20'
    ) {
      score += 18;
    }
    if (
      (normalized.includes('power') || normalized.includes('electric')) &&
      (item.id === 'C08' || item.id === 'C09')
    ) {
      score += 14;
    }
    if (
      (normalized.includes('battery') || normalized.includes('15%') || normalized.includes('phone')) &&
      item.id === 'C04'
    ) {
      score += 20;
    }
    if (
      (normalized.includes('car') || normalized.includes('underpass') || normalized.includes('stalled')) &&
      (item.id === 'C14' || item.id === 'C18')
    ) {
      score += 18;
    }
    if (
      (normalized.includes('kid') || normalized.includes('child')) &&
      (item.id === 'C18' || item.id === 'C06')
    ) {
      score += 12;
    }
    if (
      (normalized.includes('trapped') || normalized.includes('first floor') || normalized.includes('roof')) &&
      (item.id === 'C02' || item.id === 'C05')
    ) {
      score += 12;
    }

    return { item, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);

  return scored.slice(0, 3).map(({ item }) => ({
    step: item.text,
    sourceId: item.id,
    category: item.category,
  }));
}

/**
 * Curated offline-safe Full Family Plan builder for Preview Mode (when Firebase env keys are not yet set).
 * Adapts cleanly to elderly care, children/vehicles, power cuts, and low battery while remaining 100% grounded.
 */
function buildPreviewFullFamilyPlan(input: string): FullFamilyPlan {
  const lower = input.toLowerCase();
  const hasElderly = /elderly|mother|father|senior|grand|medicine|insulin|mobility/.test(lower);
  const hasKids = /kid|child|baby|infant|school/.test(lower);
  const hasCar = /car|vehicle|underpass|stalled|driving|road/.test(lower);
  const hasLowBattery = /battery|phone|charge|15%|10%|power cut/.test(lower);

  const pack: string[] = [
    'Sealed waterproof pouch with Aadhaar/ID proofs, cash, and emergency phone numbers.',
    'At least 3 liters of sealed drinking water per person and ready-to-eat dry snacks.',
    hasElderly
      ? '3–5 days of prescription medicines (BP, diabetes/insulin, asthma), spectacles, and mobility aids in zip-lock bags.'
      : 'First-aid kit, antiseptic wipes, ORS packets, and 3–5 days of essential daily medicines.',
    hasLowBattery
      ? 'Fully charged power bank, charging cables, battery-powered torch, and a rescue whistle.'
      : 'Battery-powered flashlight, spare batteries, whistle, and dry towels or light blankets.',
  ];
  if (hasKids) {
    pack.push('Dry spare clothes, warm blanket, clean water, and comfort snacks for children.');
  }

  const contacts: string[] = [
    '112 — National Emergency Response (Police, Fire, Rescue & Ambulance).',
    '1070 / 1077 — State & District Disaster Management Control Room (SDMA / Collectorate).',
    'NDRF / Local Municipal Flood Helpline — Share exact street landmark, floor number, and headcount.',
    hasElderly
      ? 'Nearest hospital / family doctor + one out-of-area relative notified via SMS with medical needs.'
      : 'One designated out-of-area family contact sent your exact GPS pin and headcount by SMS.',
  ];

  const during: string[] = [
    hasCar
      ? 'Abandon any stalled vehicle near an underpass immediately and guide everyone to high, dry ground—never restart the engine.'
      : 'Move immediately to the highest dry indoor floor or elevated ground; avoid closed attics without exit.',
    'Stay strictly away from moving floodwater, submerged electric poles, wet sockets, and open drains.',
    hasLowBattery
      ? 'Switch phone to low-power mode, dim brightness, and rely on short SMS updates rather than voice calls.'
      : 'Switch off the main electrical breaker and LPG valve only if completely dry and safely reachable.',
    hasElderly
      ? 'Keep elderly family members dry, warm, and seated on an upper dry floor; alert 112 early if oxygen or power-dependent care is needed.'
      : 'Signal rescuers from a visible window or balcony with a torch or bright cloth if water blocks exits.',
  ];

  const after: string[] = [
    'Do not restore main electrical power until a qualified electrician inspects wet wiring, sumps, and distribution boards.',
    'Boil drinking water for at least 1 minute or use sealed bottled water until municipal supply is declared safe.',
    'Wear closed footwear while inspecting ground-floor rooms; watch for snakes, broken glass, and structural wall cracks.',
    'Wash flood-exposed skin with soap and clean water, disinfect surfaces, and discard flood-soaked food or open medicines.',
  ];

  return { pack, contacts, during, after };
}

const TAMIL_PREVIEW_MAP: Record<string, string> = {
  'Sealed waterproof pouch with Aadhaar/ID proofs, cash, and emergency phone numbers.':
    'ஆதார்/அடையாள அட்டைகள், பணம் மற்றும் அவசர தொலைபேசி எண்கள் கொண்ட நீர்புகா பை.',
  'At least 3 liters of sealed drinking water per person and ready-to-eat dry snacks.':
    'ஒவ்வொருவருக்கும் குறைந்தது 3 லிட்டர் சீல் செய்யப்பட்ட குடிநீர் மற்றும் உலர் உணவுப் பொருட்கள்.',
  '3–5 days of prescription medicines (BP, diabetes/insulin, asthma), spectacles, and mobility aids in zip-lock bags.':
    '3–5 நாட்களுக்கான முக்கிய மருந்துகள் (ரத்த அழுத்தம், சர்க்கரை/இன்சுலின், ஆஸ்துமா), கண்ணாடி மற்றும் உதவி உபகரணங்களை நீர்புகா பையில் வைக்கவும்.',
  'First-aid kit, antiseptic wipes, ORS packets, and 3–5 days of essential daily medicines.':
    'முதலுதவிப் பெட்டி, கிருமிநாசினி, ORS பாக்கெட்டுகள் மற்றும் 3–5 நாட்களுக்கான அத்தியாவசிய மருந்துகள்.',
  'Fully charged power bank, charging cables, battery-powered torch, and a rescue whistle.':
    'முழுமையாக சார்ஜ் செய்த பவர் பேங்க், சார்ஜிங் கேபிள்கள், பேட்டரி டார்ச் லைட் மற்றும் மீட்பு விசில்.',
  'Battery-powered flashlight, spare batteries, whistle, and dry towels or light blankets.':
    'பேட்டரி டார்ச் லைட், கூடுதல் பேட்டரிகள், விசில் மற்றும் உலர்ந்த துண்டுகள் அல்லது போர்வைகள்.',
  'Dry spare clothes, warm blanket, clean water, and comfort snacks for children.':
    'குழந்தைகளுக்கான உலர்ந்த மாற்று உடைகள், வெதுவெதுப்பான போர்வை, சுத்தமான குடிநீர் மற்றும் சிற்றுண்டிகள்.',
  '112 — National Emergency Response (Police, Fire, Rescue & Ambulance).':
    '112 — தேசிய அவசர உதவி எண் (காவல், தீயணைப்பு, மீட்பு மற்றும் ஆம்புலன்ஸ்).',
  '1070 / 1077 — State & District Disaster Management Control Room (SDMA / Collectorate).':
    '1070 / 1077 — மாநில மற்றும் மாவட்ட பேரிடர் மேலாண்மை கட்டுப்பாட்டு அறை (SDMA).',
  'NDRF / Local Municipal Flood Helpline — Share exact street landmark, floor number, and headcount.':
    'NDRF / உள்ளூர் மாநகராட்சி வெள்ள உதவி எண் — சரியான தெரு அடையாளம், தளம் மற்றும் நபர்களின் எண்ணிக்கையைப் பகிரவும்.',
  'Nearest hospital / family doctor + one out-of-area relative notified via SMS with medical needs.':
    'அருகிலுள்ள மருத்துவமனை / குடும்ப மருத்துவர் மற்றும் வெளியூர் உறவினருக்கு மருத்துவத் தேவைகளுடன் SMS அனுப்பவும்.',
  'One designated out-of-area family contact sent your exact GPS pin and headcount by SMS.':
    'வெளியூரில் உள்ள குடும்ப உறுப்பினருக்கு உங்கள் சரியான GPS இடம் மற்றும் நபர்களின் எண்ணிக்கையை SMS மூலம் அனுப்பவும்.',
  'Abandon any stalled vehicle near an underpass immediately and guide everyone to high, dry ground—never restart the engine.':
    'சுரங்கப்பாதை அருகே நின்ற வாகனத்தை உடனடியாக விட்டு இறங்கி அனைவரையும் உயரமான உலர்ந்த இடத்திற்கு அழைத்துச் செல்லவும்; என்ஜினை மீண்டும் இயக்க வேண்டாம்.',
  'Move immediately to the highest dry indoor floor or elevated ground; avoid closed attics without exit.':
    'உடனடியாக பாதுகாப்பான மேல் தளம் அல்லது உயரமான உலர்ந்த இடத்திற்குச் செல்லவும்; வெளியேறும் வழி இல்லாத மூடிய பரண்களைத் தவிர்க்கவும்.',
  'Stay strictly away from moving floodwater, submerged electric poles, wet sockets, and open drains.':
    'ஓடும் வெள்ள நீர், நீரில் மூழ்கிய மின்கம்பங்கள், ஈரமான சுவிட்சுகள் மற்றும் திறந்த வடிகால்களிலிருந்து விலகி இருக்கவும்.',
  'Switch phone to low-power mode, dim brightness, and rely on short SMS updates rather than voice calls.':
    'தொலைபேசியை பேட்டரி சேவர் பயன்முறையில் வைத்து, திரை வெளிச்சத்தைக் குறைத்து, குரல் அழைப்புகளுக்குப் பதிலாக சுருக்கமான SMS அனுப்பவும்.',
  'Switch off the main electrical breaker and LPG valve only if completely dry and safely reachable.':
    'முற்றிலும் உலர்ந்திருந்து பாதுகாப்பாக எட்ட முடிந்தால் மட்டுமே மெயின் மின்சார சுவிட்ச் மற்றும் LPG வால்வை அணைக்கவும்.',
  'Keep elderly family members dry, warm, and seated on an upper dry floor; alert 112 early if oxygen or power-dependent care is needed.':
    'முதியவர்களை மேல் தளத்தில் உலர்ந்ததாகவும் வெதுவெதுப்பாகவும் வைத்திருங்கள்; ஆக்ஸிஜன் அல்லது மின் மருத்துவ உதவி தேவைப்பட்டால் முன்கூட்டியே 112-க்கு தெரிவிக்கவும்.',
  'Signal rescuers from a visible window or balcony with a torch or bright cloth if water blocks exits.':
    'வெளியேறும் வழிகளை நீர் அடைத்தால், டார்ச் லைட் அல்லது பிரகாசமான துணியால் ஜன்னல் அல்லது பால்கனியிலிருந்து மீட்புப் படையினருக்கு சைகை காட்டவும்.',
  'Do not restore main electrical power until a qualified electrician inspects wet wiring, sumps, and distribution boards.':
    'தகுதியான எலக்ட்ரீஷியன் ஈரமான வயரிங் மற்றும் மெயின் போர்டை பரிசோதிக்கும் வரை மின்சாரத்தை மீண்டும் இயக்க வேண்டாம்.',
  'Boil drinking water for at least 1 minute or use sealed bottled water until municipal supply is declared safe.':
    'மாநகராட்சி குடிநீர் பாதுகாப்பானது என அறிவிக்கும் வரை குடிநீரை குறைந்தது 1 நிமிடம் கொதிக்க வைத்து குடிக்கவும் அல்லது சீல் செய்யப்பட்ட நீரைப் பயன்படுத்தவும்.',
  'Wear closed footwear while inspecting ground-floor rooms; watch for snakes, broken glass, and structural wall cracks.':
    'தரைத்தள அறைகளைப் பார்வையிடும்போது மூடிய காலணிகளை அணியுங்கள்; பாம்புகள், உடைந்த கண்ணாடி மற்றும் சுவர் விரிசல்களைக் கவனிக்கவும்.',
  'Wash flood-exposed skin with soap and clean water, disinfect surfaces, and discard flood-soaked food or open medicines.':
    'வெள்ள நீர் பட்ட தோலை சோப்பு மற்றும் சுத்தமான நீரால் கழுவவும்; மேற்பரப்புகளை கிருமிநாசினியால் சுத்தம் செய்து வெள்ளத்தில் நனைந்த உணவு மற்றும் மருந்துகளை அப்புறப்படுத்தவும்.',
};

function buildPreviewTamilTranslation(plan: FullFamilyPlan): FullFamilyPlan {
  const translateLines = (lines: string[]) =>
    lines.map((line) => TAMIL_PREVIEW_MAP[line] ?? line);

  return {
    pack: translateLines(plan.pack),
    contacts: translateLines(plan.contacts),
    during: translateLines(plan.during),
    after: translateLines(plan.after),
  };
}

/**
 * Run browser-native Chrome Prompt API directly when Firebase is not configured.
 */
async function runBrowserPromptAPI(prompt: string, systemPrompt: string): Promise<string | null> {
  const api = getBrowserPromptAPI();
  if (!api) return null;

  try {
    if (typeof api.availability === 'function') {
      const status = await api.availability();
      if (status !== 'available' && status !== 'readily') {
        return null;
      }
    } else if (typeof api.capabilities === 'function') {
      const caps = await api.capabilities();
      if (caps?.available !== 'readily' && caps?.available !== 'available') {
        return null;
      }
    }

    const session = await api.create({
      systemPrompt,
      initialPrompts: [{ role: 'system', content: systemPrompt }],
    });

    try {
      const responseText = await session.prompt(prompt);
      return responseText;
    } finally {
      session.destroy?.();
    }
  } catch {
    return null;
  }
}

/**
 * Core Hybrid Routing Decision Engine (4-case exact state machine).
 */
export async function runFloodGuidance(
  input: string,
  mode: GuidanceMode,
  options?: RunGuidanceOptions,
): Promise<FloodGuidanceResult> {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const trimmedInput = input.trim();
  const isOnline = getEffectiveOnline(options);
  const connectivity: 'Online' | 'Offline' = isOnline ? 'Online' : 'Offline';

  const activeConfig: RemoteConfigDefaults = {
    ...getActiveRemoteConfig(),
    ...options?.overrideConfig,
  };
  const thresholdChars = activeConfig.max_on_device_chars;
  const cloudModelName = activeConfig.cloud_model_name;
  const activeChecklist = getChecklistForConfig(activeConfig);

  // ---------------------------------------------------------------------------
  // CASE 1: mode === 'full_plan'
  // ---------------------------------------------------------------------------
  if (mode === 'full_plan') {
    if (!isOnline) {
      return {
        kind: 'requires_online',
        requiresOnline: true,
        message:
          'Full Family Plans require an internet connection to run on the cloud model. You can still generate 3 immediate offline Do-Now steps right now.',
      };
    }

    const fullPlanPrompt = [
      'You are FloodLine, a calm Indian flood emergency guidance assistant aligned with NDMA/SDMA safety guidelines.',
      'Create a concise, practical Full Family Flood Plan tailored to the user situation.',
      'Return STRICT JSON ONLY with this exact schema (3-4 short, clear bullet strings per array):',
      '{ "pack": string[], "contacts": string[], "during": string[], "after": string[] }',
      'Include India emergency numbers (112, 1070/1077 SDMA, NDRF) in contacts.',
      'Do not include markdown commentary outside JSON.',
      '',
      `User situation: ${trimmedInput}`,
    ].join('\n');

    if (firebaseAI) {
      try {
        const model = getGenerativeModel(firebaseAI, {
          mode: InferenceMode.ONLY_IN_CLOUD,
          inCloudParams: {
            model: cloudModelName,
            generationConfig: {
              responseMimeType: 'application/json',
            },
          },
        });
        const response = await model.generateContent(fullPlanPrompt);
        const parsedPlan = parseFullPlanJson(response.response.text());
        if (parsedPlan) {
          return {
            kind: 'full_plan',
            plan: parsedPlan,
            isPreviewTemplate: false,
            telemetry: {
              id: createEntryId(),
              timestamp: nowTimestamp(),
              connectivity,
              route: 'CLOUD',
              reason: 'User requested Full Family Plan',
              source: cloudModelName,
              latencyMs: measureLatencyMs(startedAt),
              inputChars: trimmedInput.length,
              thresholdChars,
            },
          };
        }
      } catch (error) {
        console.warn('[FloodLine] Cloud Full Family Plan failed, falling back safely:', error);
      }
    }

    // Graceful Preview Mode: curated situation-adapted family plan
    const previewPlan = buildPreviewFullFamilyPlan(trimmedInput);
    return {
      kind: 'full_plan',
      plan: previewPlan,
      isPreviewTemplate: true,
      telemetry: {
        id: createEntryId(),
        timestamp: nowTimestamp(),
        connectivity,
        route: 'CLOUD',
        reason: 'User requested Full Family Plan',
        source: `${cloudModelName} (Preview Template)`,
        latencyMs: measureLatencyMs(startedAt),
        inputChars: trimmedInput.length,
        thresholdChars,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // CASE 2: mode === 'do_now' AND input.length > max_on_device_chars AND online
  // ---------------------------------------------------------------------------
  const systemPrompt = buildGroundedDoNowSystemPrompt(activeChecklist);
  const userDoNowPrompt = `Situation: "${trimmedInput}"\nReturn ONLY a JSON array of 3 objects [{"step": "...", "sourceId": "C01"}] grounded strictly in the verified checklist IDs.`;

  if (trimmedInput.length > thresholdChars && isOnline) {
    const thresholdReason = `Input length (${trimmedInput.length}) exceeded Remote Config threshold (${thresholdChars})`;

    if (firebaseAI) {
      try {
        const cloudModel = getGenerativeModel(firebaseAI, {
          mode: InferenceMode.ONLY_IN_CLOUD,
          inCloudParams: {
            model: cloudModelName,
            systemInstruction: systemPrompt,
            generationConfig: {
              responseMimeType: 'application/json',
            },
          },
        });
        const result = await cloudModel.generateContent(userDoNowPrompt);
        const parsedSteps = parseDoNowStepsJson(result.response.text(), activeChecklist);
        if (parsedSteps) {
          return {
            kind: 'do_now',
            steps: parsedSteps,
            checklist: activeChecklist,
            groundedInChecklist: true,
            telemetry: {
              id: createEntryId(),
              timestamp: nowTimestamp(),
              connectivity,
              route: 'CLOUD',
              reason: thresholdReason,
              source: cloudModelName,
              latencyMs: measureLatencyMs(startedAt),
              inputChars: trimmedInput.length,
              thresholdChars,
            },
          };
        }
      } catch (error) {
        console.warn('[FloodLine] Cloud Do-Now call failed, using deterministic grounding:', error);
      }
    }

    // Graceful Preview Mode for Case 2 cloud threshold path
    const groundedSteps = scoreChecklistForSituation(trimmedInput, activeChecklist);
    return {
      kind: 'do_now',
      steps: groundedSteps,
      checklist: activeChecklist,
      groundedInChecklist: true,
      telemetry: {
        id: createEntryId(),
        timestamp: nowTimestamp(),
        connectivity,
        route: 'CLOUD',
        reason: thresholdReason,
        source: `${cloudModelName} (Preview Cloud Path)`,
        latencyMs: measureLatencyMs(startedAt),
        inputChars: trimmedInput.length,
        thresholdChars,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // CASE 3: mode === 'do_now' (Default Fast Path — Attempt On-Device First)
  // ---------------------------------------------------------------------------
  // 3a. Injectable local runner (used for deterministic unit testing of Case 3)
  if (options?.localModelRunner) {
    try {
      const rawText = await options.localModelRunner(userDoNowPrompt, systemPrompt);
      const parsedSteps = parseDoNowStepsJson(rawText, activeChecklist);
      if (parsedSteps) {
        return {
          kind: 'do_now',
          steps: parsedSteps,
          checklist: activeChecklist,
          groundedInChecklist: true,
          telemetry: {
            id: createEntryId(),
            timestamp: nowTimestamp(),
            connectivity,
            route: 'ON_DEVICE',
            reason: isOnline ? 'Default fast on-device path' : 'Offline — routed locally',
            source: 'Gemini Nano (Chrome Built-in)',
            latencyMs: measureLatencyMs(startedAt),
            inputChars: trimmedInput.length,
            thresholdChars,
          },
        };
      }
    } catch {
      // Fall through cleanly to Case 4 Static Fallback
    }
  }

  // 3b. Firebase AI Logic hybrid inference (PREFER_ON_DEVICE online, ONLY_ON_DEVICE offline)
  if (firebaseAI) {
    try {
      const hybridModel = getGenerativeModel(firebaseAI, {
        mode: isOnline ? InferenceMode.PREFER_ON_DEVICE : InferenceMode.ONLY_ON_DEVICE,
        inCloudParams: {
          model: cloudModelName,
          systemInstruction: systemPrompt,
          generationConfig: {
            responseMimeType: 'application/json',
          },
        },
        onDeviceParams: {
          createOptions: {
            initialPrompts: [
              {
                role: 'system',
                content: [{ type: 'text', value: systemPrompt }],
              },
            ],
          },
        },
      });

      const result = await hybridModel.generateContent(userDoNowPrompt);
      const parsedSteps = parseDoNowStepsJson(result.response.text(), activeChecklist);

      if (parsedSteps) {
        const ranOnDevice = result.response.inferenceSource === InferenceSource.ON_DEVICE;
        return {
          kind: 'do_now',
          steps: parsedSteps,
          checklist: activeChecklist,
          groundedInChecklist: true,
          telemetry: {
            id: createEntryId(),
            timestamp: nowTimestamp(),
            connectivity,
            route: ranOnDevice ? 'ON_DEVICE' : 'CLOUD',
            reason: ranOnDevice
              ? isOnline
                ? 'Default fast on-device path'
                : 'Offline — routed locally'
              : 'On-device model unavailable — Firebase AI Logic fell back to Cloud',
            source: ranOnDevice ? 'Gemini Nano (Chrome Built-in)' : cloudModelName,
            latencyMs: measureLatencyMs(startedAt),
            inputChars: trimmedInput.length,
            thresholdChars,
          },
        };
      }
    } catch (error) {
      console.warn('[FloodLine] Firebase AI Logic on-device/hybrid call fell back:', error);
    }
  } else {
    // 3c. Preview Mode without Firebase keys: try Chrome built-in LanguageModel / window.ai directly
    const browserRaw = await runBrowserPromptAPI(userDoNowPrompt, systemPrompt);
    if (browserRaw) {
      const parsedSteps = parseDoNowStepsJson(browserRaw, activeChecklist);
      if (parsedSteps) {
        return {
          kind: 'do_now',
          steps: parsedSteps,
          checklist: activeChecklist,
          groundedInChecklist: true,
          telemetry: {
            id: createEntryId(),
            timestamp: nowTimestamp(),
            connectivity,
            route: 'ON_DEVICE',
            reason: isOnline ? 'Default fast on-device path' : 'Offline — routed locally',
            source: 'Gemini Nano (Chrome Built-in)',
            latencyMs: measureLatencyMs(startedAt),
            inputChars: trimmedInput.length,
            thresholdChars,
          },
        };
      }
    }
  }

  // ---------------------------------------------------------------------------
  // CASE 4: Static Fallback (On-Device unavailable AND Offline, OR local throws / preview fallback)
  // ---------------------------------------------------------------------------
  const matchedSteps = scoreChecklistForSituation(trimmedInput, activeChecklist);
  return {
    kind: 'static_fallback',
    steps: matchedSteps,
    checklist: activeChecklist,
    offlineMode: !isOnline,
    telemetry: {
      id: createEntryId(),
      timestamp: nowTimestamp(),
      connectivity,
      route: 'STATIC_FALLBACK',
      reason: isOnline
        ? 'No local Gemini Nano model detected — deterministic verified checklist match'
        : 'Offline & local Gemini Nano unavailable',
      source: 'Bundled Verified Checklist',
      latencyMs: measureLatencyMs(startedAt),
      inputChars: trimmedInput.length,
      thresholdChars,
    },
  };
}

/**
 * Translate a generated Full Family Plan into natural Tamil (Cloud only).
 */
export async function translatePlanToTamil(
  plan: FullFamilyPlan,
  options?: Pick<RunGuidanceOptions, 'simulateOffline' | 'overrideConfig' | 'forceNavigatorOnline'>,
): Promise<TranslateTamilResult> {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const isOnline = getEffectiveOnline(options);

  if (!isOnline) {
    throw new Error('Tamil translation runs in the cloud (requires internet)');
  }

  const activeConfig: RemoteConfigDefaults = {
    ...getActiveRemoteConfig(),
    ...options?.overrideConfig,
  };
  const cloudModelName = activeConfig.cloud_model_name;
  const serializedPlan = JSON.stringify(plan);

  if (firebaseAI) {
    try {
      const model = getGenerativeModel(firebaseAI, {
        mode: InferenceMode.ONLY_IN_CLOUD,
        inCloudParams: {
          model: cloudModelName,
          generationConfig: {
            responseMimeType: 'application/json',
          },
        },
      });

      const prompt = [
        'Translate the following flood emergency family plan JSON into natural, clear, respectful Tamil suitable for emergency reading.',
        'Preserve all numbers (112, 1070, 1077, NDRF, SDMA) and exact JSON keys: { "pack": string[], "contacts": string[], "during": string[], "after": string[] }.',
        'Return STRICT JSON ONLY.',
        serializedPlan,
      ].join('\n');

      const response = await model.generateContent(prompt);
      const parsedTamil = parseFullPlanJson(response.response.text());

      if (parsedTamil) {
        return {
          translatedPlan: parsedTamil,
          isPreviewTranslation: false,
          telemetry: {
            id: createEntryId(),
            timestamp: nowTimestamp(),
            connectivity: 'Online',
            route: 'CLOUD',
            reason: 'Tamil translation (Cloud only)',
            source: cloudModelName,
            latencyMs: measureLatencyMs(startedAt),
            inputChars: serializedPlan.length,
            thresholdChars: activeConfig.max_on_device_chars,
          },
        };
      }
    } catch (error) {
      console.warn('[FloodLine] Cloud Tamil translation fell back to preview map:', error);
    }
  }

  const previewTamil = buildPreviewTamilTranslation(plan);
  return {
    translatedPlan: previewTamil,
    isPreviewTranslation: true,
    telemetry: {
      id: createEntryId(),
      timestamp: nowTimestamp(),
      connectivity: 'Online',
      route: 'CLOUD',
      reason: 'Tamil translation (Cloud only)',
      source: `${cloudModelName} (Preview Tamil)`,
      latencyMs: measureLatencyMs(startedAt),
      inputChars: serializedPlan.length,
      thresholdChars: activeConfig.max_on_device_chars,
    },
  };
}
