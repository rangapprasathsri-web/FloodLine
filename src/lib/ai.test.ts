import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUNDLED_CHECKLIST,
  mergeRemoteChecklist,
} from '../data/checklist';
import {
  parseDoNowStepsJson,
  runFloodGuidance,
  scoreChecklistForSituation,
  translatePlanToTamil,
} from './ai';

test('bundled checklist contains 25 verified items across all 4 categories', () => {
  assert.equal(BUNDLED_CHECKLIST.length, 25);
  const categories = new Set(BUNDLED_CHECKLIST.map((item) => item.category));
  assert.deepEqual(categories, new Set([
    'Immediate Life Safety',
    'Electricity & Water',
    'Evacuation',
    'Medical & Elderly Care',
  ]));
});

test('mergeRemoteChecklist safely merges valid JSON array and ignores malformed input', () => {
  const merged = mergeRemoteChecklist(
    BUNDLED_CHECKLIST,
    JSON.stringify(['Avoid basement parking garages during flash flood alerts.']),
  );
  assert.equal(merged.length, 26);
  assert.equal(merged[25].id, 'R01');

  const invalid = mergeRemoteChecklist(BUNDLED_CHECKLIST, '{not valid json');
  assert.equal(invalid.length, 25);
});

test('parseDoNowStepsJson strips markdown fences and verifies checklist IDs', () => {
  const fencedOutput = [
    '```json',
    '[',
    '  {"step": "Move your elderly mother to the upper floor first.", "sourceId": "C20"},',
    '  {"step": "Turn off main power only if dry.", "sourceId": "C08"},',
    '  {"step": "Call 112 if water rises quickly.", "sourceId": "C02"}',
    ']',
    '```',
  ].join('\n');

  const steps = parseDoNowStepsJson(fencedOutput, BUNDLED_CHECKLIST);
  assert.ok(steps);
  assert.equal(steps.length, 3);
  assert.equal(steps[0].sourceId, 'C20');
  assert.equal(steps[1].sourceId, 'C08');
  assert.equal(steps[2].sourceId, 'C02');

  // Rejects fabricated / hallucinated IDs outside checklist
  const hallucinated = JSON.stringify([
    { step: 'Fake advice', sourceId: 'C99' },
    { step: 'Move up', sourceId: 'C01' },
    { step: 'Call 112', sourceId: 'C02' },
  ]);
  assert.equal(parseDoNowStepsJson(hallucinated, BUNDLED_CHECKLIST), null);
});

test('deterministic keyword scorer surfaces situation-specific guidelines', () => {
  const elderlyPower = scoreChecklistForSituation(
    'Water entering ground floor, elderly mother, power cut',
  );
  const elderlyIds = elderlyPower.map((s) => s.sourceId);
  assert.equal(elderlyIds.length, 3);
  assert.ok(elderlyIds.includes('C20'), 'should prioritize elderly mobility item C20');
  assert.ok(
    elderlyIds.includes('C08') || elderlyIds.includes('C09'),
    'should include electrical safety item C08 or C09',
  );

  const carKids = scoreChecklistForSituation('Car stalled near flooded underpass, 2 kids');
  const carIds = carKids.map((s) => s.sourceId);
  assert.ok(carIds.includes('C14'), 'should prioritize abandoning stalled vehicle C14');
  assert.ok(carIds.includes('C18') || carIds.includes('C06'), 'should prioritize child safety');
});

test('Case 1: full_plan returns requiresOnline when offline and CLOUD plan when online', async () => {
  const offlineRes = await runFloodGuidance(
    'Water entering ground floor, elderly mother, power cut',
    'full_plan',
    { simulateOffline: true },
  );
  assert.equal(offlineRes.kind, 'requires_online');
  if (offlineRes.kind === 'requires_online') {
    assert.equal(offlineRes.requiresOnline, true);
  }

  const onlineRes = await runFloodGuidance(
    'Water entering ground floor, elderly mother, power cut',
    'full_plan',
    { forceNavigatorOnline: true },
  );
  assert.equal(onlineRes.kind, 'full_plan');
  if (onlineRes.kind === 'full_plan') {
    assert.equal(onlineRes.telemetry.route, 'CLOUD');
    assert.equal(onlineRes.telemetry.reason, 'User requested Full Family Plan');
    assert.ok(onlineRes.plan.pack.length >= 3);
    assert.ok(onlineRes.plan.contacts.length >= 3);
    assert.ok(onlineRes.plan.during.length >= 3);
    assert.ok(onlineRes.plan.after.length >= 3);
  }
});

test('Case 2: do_now routes to CLOUD when input exceeds Remote Config threshold online', async () => {
  const longInput =
    'Water has entered our ground floor apartment after four hours of heavy monsoon rain. My elderly mother uses a walker and takes daily blood pressure medication. Power is out across the street and our phones are under 25% battery.';
  assert.ok(longInput.length > 160);

  const result = await runFloodGuidance(longInput, 'do_now', {
    forceNavigatorOnline: true,
    overrideConfig: { max_on_device_chars: 160 },
  });

  assert.equal(result.kind, 'do_now');
  if (result.kind === 'do_now') {
    assert.equal(result.telemetry.route, 'CLOUD');
    assert.match(result.telemetry.reason, /exceeded Remote Config threshold \(160\)/);
    assert.equal(result.steps.length, 3);
  }
});

test('Case 3: do_now routes ON_DEVICE when local Gemini Nano runner succeeds', async () => {
  const mockNano = async () =>
    JSON.stringify([
      { step: 'Switch phone to battery saver and SMS GPS location.', sourceId: 'C04' },
      { step: 'Call 112 with floor number and headcount.', sourceId: 'C02' },
      { step: 'Signal rescuers from a visible window with a torch.', sourceId: 'C05' },
    ]);

  const result = await runFloodGuidance(
    'Trapped on first floor, phone battery 15%, heavy rain',
    'do_now',
    { simulateOffline: true, localModelRunner: mockNano },
  );

  assert.equal(result.kind, 'do_now');
  if (result.kind === 'do_now') {
    assert.equal(result.telemetry.route, 'ON_DEVICE');
    assert.equal(result.telemetry.connectivity, 'Offline');
    assert.equal(result.telemetry.reason, 'Offline — routed locally');
    assert.equal(result.telemetry.source, 'Gemini Nano (Chrome Built-in)');
    assert.equal(result.steps[0].sourceId, 'C04');
  }
});

test('Case 4: do_now falls back cleanly to STATIC_FALLBACK when offline & no local model', async () => {
  const result = await runFloodGuidance(
    'Trapped on first floor, phone battery 15%, heavy rain',
    'do_now',
    { simulateOffline: true },
  );

  assert.equal(result.kind, 'static_fallback');
  if (result.kind === 'static_fallback') {
    assert.equal(result.telemetry.route, 'STATIC_FALLBACK');
    assert.equal(result.telemetry.source, 'Bundled Verified Checklist');
    assert.equal(result.telemetry.reason, 'Offline & no local Gemini Nano model detected');
    assert.equal(result.steps.length, 3);
    assert.equal(result.checklist.length, 25);
  }
});

test('translatePlanToTamil blocks offline and logs CLOUD telemetry online', async () => {
  const onlinePlanRes = await runFloodGuidance(
    'Car stalled near flooded underpass, 2 kids',
    'full_plan',
    { forceNavigatorOnline: true },
  );
  assert.equal(onlinePlanRes.kind, 'full_plan');
  if (onlinePlanRes.kind !== 'full_plan') return;

  await assert.rejects(
    () => translatePlanToTamil(onlinePlanRes.plan, { simulateOffline: true }),
    /requires internet/i,
  );

  const tamilRes = await translatePlanToTamil(onlinePlanRes.plan, {
    forceNavigatorOnline: true,
  });
  assert.equal(tamilRes.telemetry.route, 'CLOUD');
  assert.equal(tamilRes.telemetry.reason, 'Tamil translation (Cloud only)');
  assert.ok(tamilRes.translatedPlan.pack[0].length > 0);
  // Contains Tamil Unicode characters
  assert.match(tamilRes.translatedPlan.contacts[0], /[\u0B80-\u0BFF]/);
});
