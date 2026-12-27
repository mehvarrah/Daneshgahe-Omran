import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRIDGE_CAPSTONE_SPEC,
  PERSONAL_CITY_LANDMARKS,
} from '../../data/journey/journey_bridge_catalog';
import { emptyMasteryStore } from './mastery_engine';
import {
  CityStoreSchema,
  emptyCityStore,
  evaluatePedestrianBridgeDesign,
  evaluatePersonalCityLandmarks,
  savePassedBridgeToCity,
  setCitySimpleMode,
} from './capstone_city_engine';
import { initialProgress } from './progress';

test('Phase 6 catalog defines 7 civil discipline-to-landmark mappings and explicit educational safety disclaimer', () => {
  assert.equal(PERSONAL_CITY_LANDMARKS.length, 7);
  const disciplines = new Set(PERSONAL_CITY_LANDMARKS.map((l) => l.discipline));
  assert.deepEqual(
    disciplines,
    new Set(['steel', 'geotech', 'analysis', 'concrete', 'water', 'roads', 'seismic'])
  );
  assert.ok(BRIDGE_CAPSTONE_SPEC.safetyDisclaimer[0].includes('تأیید ایمنی اجرایی'));
  assert.equal(BRIDGE_CAPSTONE_SPEC.span_m, 12);
});

test('Phase 6 unstable bridge support configs (roller+roller and pin+free) are handled cleanly with clear messages', () => {
  const rollerRoller = evaluatePedestrianBridgeDesign({
    topology: 'pratt_truss',
    supportConfig: 'roller_roller',
    trussHeight_m: 1.8,
    deckProfileId: 'IPE160',
    chordProfileId: 'BOX120',
  });
  assert.equal(rollerRoller.status, 'unstable');
  assert.equal(rollerRoller.passed, false);
  assert.equal(rollerRoller.stable, false);
  assert.ok(rollerRoller.reasonsFa[0].includes('ناپایدار'));

  const pinFree = evaluatePedestrianBridgeDesign({
    topology: 'beam_only',
    supportConfig: 'pin_free',
    trussHeight_m: 1.8,
    deckProfileId: 'IPE200',
    chordProfileId: 'BOX120',
  });
  assert.equal(pinFree.status, 'unstable');
  assert.equal(pinFree.passed, false);
  assert.ok(pinFree.reasonsFa[0].includes('ناپایدار'));
});

test('Phase 6 simple IPE160 12m beam fails deflection & stress; heavy IPE300 Pratt truss exceeds material budget', () => {
  // Simple IPE160 deck over 12m under 5 kN/m + 10 kN midspan point load -> way too flexible!
  const simpleBeam = evaluatePedestrianBridgeDesign({
    topology: 'beam_only',
    supportConfig: 'pin_roller',
    trussHeight_m: 1.8,
    deckProfileId: 'IPE160',
    chordProfileId: 'BOX120',
  });
  assert.equal(simpleBeam.stable, true);
  assert.equal(simpleBeam.status, 'rejected');
  assert.equal(simpleBeam.deflectionOk, false);
  assert.ok(simpleBeam.maxDisp_mm > BRIDGE_CAPSTONE_SPEC.maxDeflection_mm);
  assert.ok(simpleBeam.reasonsFa.some((r) => r.includes('تغییرمکان')));

  // Over-engineered heavy Pratt truss with IPE300 deck + IPE200 truss at H=2.4m -> exceeds 1100 kg steel budget!
  const overBudget = evaluatePedestrianBridgeDesign({
    topology: 'pratt_truss',
    supportConfig: 'pin_roller',
    trussHeight_m: 2.4,
    deckProfileId: 'IPE300',
    chordProfileId: 'IPE200',
  });
  assert.equal(overBudget.stable, true);
  assert.equal(overBudget.status, 'rejected');
  assert.equal(overBudget.massOk, false);
  assert.ok(overBudget.steelMass_kg > BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg);
  assert.ok(overBudget.reasonsFa.some((r) => r.includes('مصالح')));
});

test('Phase 6 completion criterion: valid 12m Pratt truss passes real 2D Frame solver, unlocks Personal City bridge, and persists', () => {
  const passing = evaluatePedestrianBridgeDesign({
    topology: 'pratt_truss',
    supportConfig: 'pin_roller',
    trussHeight_m: 1.8,
    deckProfileId: 'IPE160',
    chordProfileId: 'BOX120',
  });

  // Verify real 2D Frame DSM equilibrium: Total vertical load = 5 kN/m * 12 m + 10 kN = 70 kN => R_A = R_B = 35 kN
  assert.equal(passing.stable, true);
  assert.equal(passing.passed, true);
  assert.equal(passing.status, 'passed');
  assert.equal(passing.deflectionOk, true);
  assert.equal(passing.massOk, true);
  assert.equal(passing.stressOk, true);
  assert.ok(Math.abs(passing.reactionLeft_kN - 35) < 0.2, `Expected R_A≈35 kN, got ${passing.reactionLeft_kN}`);
  assert.ok(Math.abs(passing.reactionRight_kN - 35) < 0.2, `Expected R_B≈35 kN, got ${passing.reactionRight_kN}`);
  assert.ok(Math.abs(passing.solve.sumFyResidual_kN) < 1e-4);

  // Save passed bridge to Personal City store
  const initialStore = emptyCityStore();
  const p = initialProgress('engineer', 4);
  const mastery = emptyMasteryStore();

  const beforeLandmarks = evaluatePersonalCityLandmarks(p, mastery, initialStore);
  assert.equal(beforeLandmarks.find((l) => l.spec.id === 'city_bridge')?.unlocked, false);

  const saved = savePassedBridgeToCity(initialStore, passing, '2026-12-25T12:00:00Z');
  assert.equal(saved.saved, true);
  assert.ok(saved.store.unlockedLandmarkIds.includes('city_bridge'));
  assert.ok(saved.store.savedBridge);

  // Verify persistence round-trip via Zod schema (simulating reload/return)
  const serialized = JSON.stringify(setCitySimpleMode(saved.store, true));
  const rehydrated = CityStoreSchema.parse(JSON.parse(serialized));
  assert.equal(rehydrated.simpleMode, true);
  assert.equal(rehydrated.savedBridge?.config.topology, 'pratt_truss');

  const afterLandmarks = evaluatePersonalCityLandmarks(p, mastery, rehydrated);
  assert.equal(afterLandmarks.find((l) => l.spec.id === 'city_bridge')?.unlocked, true);
  assert.equal(afterLandmarks.find((l) => l.spec.id === 'city_bridge')?.unlockedVia, 'capstone');
});

test('Phase 6 verified skills unlock their corresponding Personal City landmarks', () => {
  const p = initialProgress('exam', 4);
  const mastery = {
    ...emptyMasteryStore(),
    evidence: [
      {
        id: 'ev_soil',
        skillId: 'skill_soil_foundations',
        missionId: 'ex_uscs_sieve',
        itemKey: 'ex_uscs_sieve.0',
        ok: true,
        hintUsed: false,
        elapsedMs: 6000,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'interactive' as const,
        answeredAt: '2026-12-25T10:00:00Z',
      },
      {
        id: 'ev_beam',
        skillId: 'skill_statics_equilibrium',
        missionId: 'ex_statics_beam6m',
        itemKey: 'ex_statics_beam6m.0',
        ok: true,
        hintUsed: false,
        elapsedMs: 7000,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'interactive' as const,
        answeredAt: '2026-12-25T10:05:00Z',
      },
    ],
  };

  const evaluated = evaluatePersonalCityLandmarks(p, mastery, emptyCityStore());
  assert.equal(evaluated.find((l) => l.spec.id === 'city_foundation')?.unlocked, true);
  assert.equal(evaluated.find((l) => l.spec.id === 'city_frame')?.unlocked, true);
  assert.equal(evaluated.find((l) => l.spec.id === 'city_bridge')?.unlocked, false);
});
