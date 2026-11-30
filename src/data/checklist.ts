export type ChecklistCategory =
  | 'Immediate Life Safety'
  | 'Electricity & Water'
  | 'Evacuation'
  | 'Medical & Elderly Care';

export interface ChecklistItem {
  id: string;
  category: ChecklistCategory;
  text: string;
  tamilText: string;
  keywords: string[];
  priorityWeight: number;
}

export const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  'Immediate Life Safety',
  'Electricity & Water',
  'Evacuation',
  'Medical & Elderly Care',
];

export const QUICK_FILL_SITUATIONS: string[] = [
  'Water entering ground floor, elderly mother, power cut',
  'Trapped on first floor, phone battery 15%, heavy rain',
  'Car stalled near flooded underpass, 2 kids',
];

export const BUNDLED_CHECKLIST: ChecklistItem[] = [
  // Immediate Life Safety (C01 - C07)
  {
    id: 'C01',
    category: 'Immediate Life Safety',
    text: 'Move immediately to the highest safe indoor floor or elevated ground away from rising water; avoid closed attics without a roof exit.',
    tamilText:
      'உயரும் வெள்ள நீரிலிருந்து விலகி உடனடியாக பாதுகாப்பான மேல் தளம் அல்லது உயரமான இடத்திற்குச் செல்லவும்; வெளியேறும் வழி இல்லாத மூடிய பரண்களைத் தவிர்க்கவும்.',
    keywords: ['ground floor', 'entering', 'rising', 'water', 'trapped', 'first floor', 'roof', 'flood', 'higher'],
    priorityWeight: 10,
  },
  {
    id: 'C02',
    category: 'Immediate Life Safety',
    text: 'Call 112 (National Emergency) or state disaster helpline (1070 / 1077) immediately if anyone is trapped, injured, or water is rising rapidly.',
    tamilText:
      'யாரேனும் சிக்கியிருந்தால், காயமடைந்திருந்தால் அல்லது நீர் வேகமாக உயர்ந்தால் உடனடியாக 112 அல்லது மாநில பேரிடர் உதவி எண் (1070 / 1077) அழைக்கவும்.',
    keywords: ['trapped', 'rescue', '112', 'emergency', 'help', 'rising', 'danger', 'stuck', 'ndrf', 'sdma'],
    priorityWeight: 9,
  },
  {
    id: 'C03',
    category: 'Immediate Life Safety',
    text: 'Never walk, wade, or swim through moving floodwater—just 15 cm (6 inches) of fast-flowing water can knock an adult off their feet and hide open manholes.',
    tamilText:
      'ஓடும் வெள்ள நீரில் நடக்கவோ நீந்தவோ வேண்டாம்—15 செ.மீ வேகமான நீர் கூட பெரியவர்களை வீழ்த்தி திறந்த சாக்கடைகளில் தள்ளக்கூடும்.',
    keywords: ['walk', 'wade', 'manhole', 'street', 'road', 'underpass', 'current', 'outside', 'flowing'],
    priorityWeight: 9,
  },
  {
    id: 'C04',
    category: 'Immediate Life Safety',
    text: 'Enable battery saver mode, lower screen brightness, close background apps, and send your exact GPS location and headcount to one family contact by SMS before battery drops below 10%.',
    tamilText:
      'பேட்டரி சேவர் பயன்முறையை இயக்கி, திரை வெளிச்சத்தைக் குறைத்து, 10% கீழ் செல்வதற்கு முன் உங்கள் சரியான இடம் மற்றும் நபர்களின் எண்ணிக்கையை SMS மூலம் குடும்பத்தினருக்கு அனுப்பவும்.',
    keywords: ['battery', '15%', 'phone', 'charge', 'low', 'signal', 'trapped', 'sms', 'location', 'power cut'],
    priorityWeight: 9,
  },
  {
    id: 'C05',
    category: 'Immediate Life Safety',
    text: 'If trapped indoors with rising water, signal rescuers from a visible window or balcony using a flashlight, bright cloth, or whistle—never break glass unnecessarily.',
    tamilText:
      'வீட்டிற்குள் சிக்கியிருந்தால், டார்ச் லைட், பிரகாசமான துணி அல்லது விசில் மூலம் ஜன்னல் அல்லது பால்கனியிலிருந்து மீட்புப் படையினருக்கு சைகை காட்டவும்.',
    keywords: ['trapped', 'first floor', 'roof', 'balcony', 'window', 'rescue', 'heavy rain', 'stranded'],
    priorityWeight: 8,
  },
  {
    id: 'C06',
    category: 'Immediate Life Safety',
    text: 'Keep children within arm’s reach at all times and away from drains, culverts, balconies, and standing water.',
    tamilText:
      'குழந்தைகளை எப்போதும் கைக்கெட்டும் தூரத்தில் வைத்து, வடிகால்கள், பால்கனிகள் மற்றும் தேங்கிய நீரிலிருந்து விலக்கி வைக்கவும்.',
    keywords: ['kids', 'child', 'children', 'baby', 'family', 'underpass', 'car', 'school'],
    priorityWeight: 9,
  },
  {
    id: 'C07',
    category: 'Immediate Life Safety',
    text: 'Stay away from riverbanks, storm drains, leaning boundary walls, and weak earthen embankments that may collapse during heavy rain.',
    tamilText:
      'கனமழையின்போது இடிந்து விழக்கூடிய ஆற்றங்கரைகள், மழைநீர் வடிகால்கள் மற்றும் சாய்ந்த சுற்றுச்சுவர்களிலிருந்து விலகி இருக்கவும்.',
    keywords: ['heavy rain', 'wall', 'river', 'drain', 'collapse', 'outside', 'bridge', 'embankment'],
    priorityWeight: 7,
  },

  // Electricity & Water (C08 - C13)
  {
    id: 'C08',
    category: 'Electricity & Water',
    text: 'Switch off the main electrical breaker and LPG gas valve ONLY if the panel is completely dry and reachable without standing in water; otherwise stay back and alert authorities.',
    tamilText:
      'மின்சார பேனல் முற்றிலும் உலர்ந்திருந்து நீரில் நிற்காமல் எட்ட முடிந்தால் மட்டுமே மெயின் சுவிட்ச் மற்றும் LPG கேஸ் வால்வை அணைக்கவும்; இல்லையெனில் விலகி இருக்கவும்.',
    keywords: ['power', 'power cut', 'electric', 'breaker', 'switch', 'ground floor', 'water', 'entering', 'inverter', 'gas'],
    priorityWeight: 10,
  },
  {
    id: 'C09',
    category: 'Electricity & Water',
    text: 'Stay far clear of fallen power lines, submerged electrical poles, transformers, inverters, and wet sockets—floodwater conducts live current silently.',
    tamilText:
      'விழுந்த மின்கம்பிகள், நீரில் மூழ்கிய மின்கம்பங்கள், டிரான்ஸ்பார்மர்கள் மற்றும் ஈரமான சுவிட்சுகளிலிருந்து விலகி இருங்கள்—வெள்ள நீர் மின்சாரத்தை கடத்தும்.',
    keywords: ['power', 'power cut', 'electric', 'wire', 'pole', 'shock', 'electrocution', 'inverter', 'wet'],
    priorityWeight: 9,
  },
  {
    id: 'C10',
    category: 'Electricity & Water',
    text: 'Use battery-powered torches or phone flashlights sparingly instead of candles or kerosene lamps near potential LPG leaks.',
    tamilText:
      'LPG கசிவு அபாயம் இருப்பதால் மெழுகுவர்த்தி அல்லது மண்ணெண்ணெய் விளக்குகளுக்குப் பதிலாக பேட்டரி டார்ச் லைட்டைப் பயன்படுத்தவும்.',
    keywords: ['power cut', 'dark', 'night', 'candle', 'torch', 'light', 'gas', 'electricity'],
    priorityWeight: 7,
  },
  {
    id: 'C11',
    category: 'Electricity & Water',
    text: 'Drink only sealed bottled water or water boiled for at least 1 minute; never consume tap or sump water contaminated by floodwater.',
    tamilText:
      'சீல் செய்யப்பட்ட குடிநீர் அல்லது குறைந்தது 1 நிமிடம் கொதிக்க வைத்த நீரை மட்டுமே குடிக்கவும்; வெள்ளம் கலந்த குழாய் அல்லது சம்ப் நீரைப் பயன்படுத்த வேண்டாம்.',
    keywords: ['drinking', 'water', 'boil', 'sump', 'contaminated', 'thirsty', 'clean', 'food'],
    priorityWeight: 7,
  },
  {
    id: 'C12',
    category: 'Electricity & Water',
    text: 'Unplug appliances and move power banks, chargers, and batteries onto high shelves only if the floor is still dry.',
    tamilText:
      'தரை இன்னும் உலர்ந்திருந்தால் மட்டுமே மின் சாதனங்களைத் துண்டித்து பவர் பேங்க் மற்றும் சார்ஜர்களை உயரமான அலமாரிகளில் வைக்கவும்.',
    keywords: ['appliance', 'ground floor', 'power', 'battery', 'charger', 'unplug', 'electronics'],
    priorityWeight: 6,
  },
  {
    id: 'C13',
    category: 'Electricity & Water',
    text: 'After water recedes, do not turn main power back on until a qualified electrician inspects wet wiring, sumps, and distribution boards.',
    tamilText:
      'நீர் வடிந்த பிறகும் தகுதியான எலக்ட்ரீஷியன் ஈரமான வயரிங் மற்றும் மெயின் போர்டை பரிசோதிக்கும் வரை மின்சாரத்தை இயக்க வேண்டாம்.',
    keywords: ['after', 'recede', 'power', 'wiring', 'electrician', 'return', 'cleanup'],
    priorityWeight: 6,
  },

  // Evacuation (C14 - C19)
  {
    id: 'C14',
    category: 'Evacuation',
    text: 'If your car stalls near a flooded underpass or rising water, abandon the vehicle immediately and move everyone on foot to higher, dry ground—do not try to restart the engine.',
    tamilText:
      'வெள்ளம் சூழ்ந்த சுரங்கப்பாதை அருகே கார் நின்றுவிட்டால் உடனடியாக வாகனத்தை விட்டு இறங்கி அனைவரும் உயரமான உலர்ந்த இடத்திற்குச் செல்லவும்; என்ஜினை மீண்டும் இயக்க முயற்சிக்க வேண்டாம்.',
    keywords: ['car', 'stalled', 'underpass', 'vehicle', 'driving', 'road', 'kids', 'submerged', 'engine'],
    priorityWeight: 10,
  },
  {
    id: 'C15',
    category: 'Evacuation',
    text: 'Never drive around road barricades or into flooded underpasses—30 cm (1 foot) of moving water can float most passenger cars.',
    tamilText:
      'சாலைத் தடுப்புகளைத் தாண்டியோ வெள்ளம் நிறைந்த சுரங்கப்பாதைகளிலோ வாகனம் ஓட்ட வேண்டாம்—30 செ.மீ ஓடும் நீர் காரை மிதக்கச் செய்யும்.',
    keywords: ['car', 'drive', 'underpass', 'barricade', 'road', 'vehicle', 'stalled'],
    priorityWeight: 9,
  },
  {
    id: 'C16',
    category: 'Evacuation',
    text: 'Grab a compact waterproof go-bag with ID proofs, essential medicines, drinking water, dry snacks, cash, whistle, and a charged power bank before evacuating.',
    tamilText:
      'வெளியேறும் முன் அடையாள அட்டைகள், அத்தியாவசிய மருந்துகள், குடிநீர், உலர் உணவு, பணம், விசில் மற்றும் சார்ஜ் செய்யப்பட்ட பவர் பேங்க் அடங்கிய நீர்புகா பையை எடுத்துக்கொள்ளவும்.',
    keywords: ['evacuate', 'pack', 'bag', 'documents', 'cash', 'water', 'food', 'leave', 'shelter'],
    priorityWeight: 7,
  },
  {
    id: 'C17',
    category: 'Evacuation',
    text: 'Follow official NDRF, SDMA, and district administration evacuation orders early—do not wait until water blocks exits or staircases.',
    tamilText:
      'வெளியேறும் வழிகள் அல்லது படிக்கட்டுகளை நீர் அடைக்கும் வரை காத்திருக்காமல் NDRF, SDMA மற்றும் மாவட்ட நிர்வாகத்தின் வெளியேற்ற அறிவிப்புகளை உடனடியாகப் பின்பற்றவும்.',
    keywords: ['evacuate', 'shelter', 'ndrf', 'sdma', 'order', 'exit', 'heavy rain', 'warning'],
    priorityWeight: 7,
  },
  {
    id: 'C18',
    category: 'Evacuation',
    text: 'If escaping a stalled vehicle with children, unbuckle and assist children out the upstream or least-flooded door first, holding hands tightly while stepping onto high curb or divider.',
    tamilText:
      'குழந்தைகளுடன் நின்ற காரிலிருந்து வெளியேறும்போது, நீர் குறைவாக உள்ள கதவு வழியாக முதலில் குழந்தைகளை இறக்கி கைகளை இறுக்கமாகப் பிடித்து உயரமான நடைபாதைக்குச் செல்லவும்.',
    keywords: ['car', 'stalled', 'kids', 'children', 'underpass', 'door', 'escape', 'seatbelt'],
    priorityWeight: 10,
  },
  {
    id: 'C19',
    category: 'Evacuation',
    text: 'Wear sturdy closed footwear if you must step onto wet ground to protect against broken glass, sharp metal, and snakes.',
    tamilText:
      'உடைந்த கண்ணாடி, கூர்மையான உலோகம் மற்றும் பாம்புகளிலிருந்து பாதுகாக்க ஈரமான தரையில் நடக்க நேர்ந்தால் உறுதியான மூடிய காலணிகளை அணியவும்.',
    keywords: ['shoes', 'footwear', 'walk', 'ground', 'snakes', 'debris', 'outside', 'evacuate'],
    priorityWeight: 6,
  },

  // Medical & Elderly Care (C20 - C25)
  {
    id: 'C20',
    category: 'Medical & Elderly Care',
    text: 'Assist elderly family members or people with limited mobility to an upper dry room FIRST, carrying their prescription medicines, spectacles, and mobility aids in a sealed plastic bag.',
    tamilText:
      'முதியவர்கள் அல்லது நடக்க சிரமப்படுபவர்களை முதலில் மேல் தள உலர்ந்த அறைக்கு அழைத்துச் சென்று, அவர்களின் மருந்துகள், கண்ணாடி மற்றும் உதவி உபகரணங்களை நீர்புகா பையில் எடுத்துக்கொள்ளவும்.',
    keywords: ['elderly', 'mother', 'father', 'grandmother', 'grandfather', 'senior', 'mobility', 'disabled', 'wheelchair', 'ground floor', 'medicine'],
    priorityWeight: 10,
  },
  {
    id: 'C21',
    category: 'Medical & Elderly Care',
    text: 'Keep critical medications (insulin, blood pressure, asthma inhalers, cardiac tablets) dry, labeled, and ready for at least 3–5 days.',
    tamilText:
      'இன்சுலின், ரத்த அழுத்தம், ஆஸ்துமா இன்ஹேலர், இதய மாத்திரைகள் போன்ற முக்கிய மருந்துகளை குறைந்தது 3–5 நாட்களுக்கு உலர்ந்த நிலையில் தயாராக வைத்திருக்கவும்.',
    keywords: ['medicine', 'elderly', 'mother', 'insulin', 'asthma', 'medical', 'tablet', 'sick', 'patient'],
    priorityWeight: 8,
  },
  {
    id: 'C22',
    category: 'Medical & Elderly Care',
    text: 'If an elderly or vulnerable person is on oxygen, dialysis, or electric medical support during a power cut, inform 112 and local medical responders immediately for priority evacuation.',
    tamilText:
      'மின்சாரத் தடையின்போது முதியவர் அல்லது நோயாளி ஆக்ஸிஜன் அல்லது மின் மருத்துவ சாதனத்தை நம்பியிருந்தால், முன்னுரிமை மீட்புக்காக உடனடியாக 112-க்கு தெரிவிக்கவும்.',
    keywords: ['elderly', 'mother', 'power cut', 'oxygen', 'medical', 'dialysis', 'hospital', 'pregnant', 'patient'],
    priorityWeight: 9,
  },
  {
    id: 'C23',
    category: 'Medical & Elderly Care',
    text: 'Keep children and elderly dry and warm with clean towels or blankets to prevent hypothermia during prolonged heavy rain.',
    tamilText:
      'தொடர் கனமழையின்போது குளிரால் உடல் வெப்பம் குறைவதைத் தடுக்க குழந்தைகள் மற்றும் முதியவர்களை உலர்ந்த துண்டுகள் அல்லது போர்வைகளால் பாதுகாக்கவும்.',
    keywords: ['kids', 'elderly', 'heavy rain', 'cold', 'wet', 'blanket', 'trapped', 'hypothermia'],
    priorityWeight: 7,
  },
  {
    id: 'C24',
    category: 'Medical & Elderly Care',
    text: 'Wash any skin exposed to floodwater immediately with clean water and soap, and cover open cuts to prevent leptospirosis and waterborne infections.',
    tamilText:
      'வெள்ள நீர் பட்ட தோலை உடனடியாக சுத்தமான நீர் மற்றும் சோப்பால் கழுவி, காயங்களை மூடி வைத்து தொற்றுநோய்களைத் தவிர்க்கவும்.',
    keywords: ['wound', 'cut', 'infection', 'water', 'skin', 'after', 'health', 'hygiene'],
    priorityWeight: 6,
  },
  {
    id: 'C25',
    category: 'Medical & Elderly Care',
    text: 'Watch for snakes, insects, and displaced animals inside shoes, staircases, and ground-floor rooms during and after flooding; seek immediate medical care for any bite.',
    tamilText:
      'வெள்ளத்தின்போதும் அதன் பிறகும் காலணிகள், படிக்கட்டுகள் மற்றும் தரைத்தள அறைகளில் பாம்புகள் மற்றும் பூச்சிகள் உள்ளதா என கவனித்து, கடித்தால் உடனடியாக மருத்துவ உதவி பெறவும்.',
    keywords: ['snake', 'bite', 'after', 'ground floor', 'recede', 'animals', 'insect'],
    priorityWeight: 6,
  },
];

export function mergeRemoteChecklist(
  base: ChecklistItem[],
  remoteOverrideJson: string,
): ChecklistItem[] {
  if (!remoteOverrideJson || !remoteOverrideJson.trim()) {
    return base;
  }

  try {
    const parsed = JSON.parse(remoteOverrideJson);
    if (!Array.isArray(parsed)) {
      return base;
    }

    const extras: ChecklistItem[] = parsed
      .filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
      .map((text, index) => ({
        id: `R${String(index + 1).padStart(2, '0')}`,
        category: 'Immediate Life Safety' as ChecklistCategory,
        text: text.trim(),
        tamilText: text.trim(),
        keywords: text
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, ' ')
          .split(/\s+/)
          .filter((word) => word.length > 3),
        priorityWeight: 9,
      }));

    return [...base, ...extras];
  } catch {
    return base;
  }
}
