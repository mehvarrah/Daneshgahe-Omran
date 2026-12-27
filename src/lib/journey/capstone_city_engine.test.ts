import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRIDGE_CAPSTONE_SPEC,
  PERSONAL_CITY_LANDMARKS,
  type BridgeDesignConfig,
} from '../../data/journey/journey_bridge_catalog';
import { INTERACTIVE_EXERCISE_MAP } from '../../data/journey/journey_interactive_exercises';
import { PLACEMENT_SKILL_DOMAINS } from '../../data/journey/journey_mastery_catalog';
import { missionIds } from './mission_catalog';
import { emptyMasteryStore } from './mastery_engine';
import {
  CityStoreSchema,
  buildPedestrianBridgeModel,
  emptyCityStore,
  evaluatePedestrianBridgeDesign,
  evaluatePersonalCityLandmarks,
  savePassedBridgeToCity,
  setCitySimpleMode,
} from './capstone_city_engine';
import { initialProgress } from './progress';
import { SECTION_PROFILES, getMemberDistLoads, solveFrame2D } from '../structural/frame2d_engine';
import { parseAndValidateFrame2DJson } from '../structural/frame2d_utils';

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

test('Personal City catalog links resolve to real interactive exercises, missions, and skills', () => {
  const validSkillIds = new Set(PLACEMENT_SKILL_DOMAINS.map((s) => s.skillId));
  for (const landmark of PERSONAL_CITY_LANDMARKS) {
    if (landmark.practiceAction.kind === 'interactive_lab') {
      assert.ok(
        INTERACTIVE_EXERCISE_MAP[landmark.practiceAction.exerciseId],
        `Landmark ${landmark.id} points to missing interactive exercise ${landmark.practiceAction.exerciseId}`
      );
    } else if (landmark.practiceAction.kind === 'mission') {
      assert.ok(
        missionIds.includes(landmark.practiceAction.missionId),
        `Landmark ${landmark.id} points to missing mission ${landmark.practiceAction.missionId}`
      );
    }
    if (landmark.unlockSkillId) {
      assert.ok(
        validSkillIds.has(landmark.unlockSkillId),
        `Landmark ${landmark.id} points to missing skill ${landmark.unlockSkillId}`
      );
    }
  }
});

test('Personal City isometric landmark coordinates stay strictly inside the terrain diamond without overlap', () => {
  for (const lm of PERSONAL_CITY_LANDMARKS) {
    const diamondRatio = Math.abs(lm.isoX - 360) / 334 + Math.abs(lm.isoY - 210) / 184;
    assert.ok(
      diamondRatio <= 0.72,
      `Landmark ${lm.id} at (${lm.isoX}, ${lm.isoY}) sits too close to / outside diamond edge (ratio=${diamondRatio.toFixed(3)})`
    );
  }
  for (let a = 0; a < PERSONAL_CITY_LANDMARKS.length; a++) {
    for (let b = a + 1; b < PERSONAL_CITY_LANDMARKS.length; b++) {
      const la = PERSONAL_CITY_LANDMARKS[a];
      const lb = PERSONAL_CITY_LANDMARKS[b];
      const dist = Math.hypot(la.isoX - lb.isoX, la.isoY - lb.isoY);
      assert.ok(
        dist >= 95,
        `Landmarks ${la.id} and ${lb.id} overlap or crowd each other (distance=${dist.toFixed(1)}px)`
      );
    }
  }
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

test('Pedestrian bridge models import cleanly into 2D Frame with complete nodes, members, sections, and loads', () => {
  const validProfileIds = new Set(SECTION_PROFILES.map((s) => s.id));
  const configs: BridgeDesignConfig[] = [
    { topology: 'beam_only', supportConfig: 'pin_roller', trussHeight_m: 1.8, deckProfileId: 'IPE200', chordProfileId: 'BOX120' },
    { topology: 'king_post', supportConfig: 'pin_roller', trussHeight_m: 1.8, deckProfileId: 'IPE160', chordProfileId: 'BOX120' },
    { topology: 'pratt_truss', supportConfig: 'pin_roller', trussHeight_m: 1.8, deckProfileId: 'IPE160', chordProfileId: 'BOX120' },
  ];

  for (const cfg of configs) {
    const built = buildPedestrianBridgeModel(cfg);
    const parsed = parseAndValidateFrame2DJson(JSON.stringify(built.model));
    assert.equal(parsed.ok, true, `Failed Frame2D JSON validation for ${cfg.topology}`);
    if (!parsed.ok) continue;

    // Exact node & member count preserved
    assert.equal(parsed.model.nodes.length, built.model.nodes.length);
    assert.equal(parsed.model.members.length, built.model.members.length);

    // Midspan point load P = -10 kN preserved on B2
    const midNode = parsed.model.nodes.find((n) => n.id === 'B2');
    assert.equal(midNode?.fy_kN, -BRIDGE_CAPSTONE_SPEC.midspanPointLoad_kN);

    // Every deck member D1..D4 carries uniform distributed load w = 5.0 kN/m in distLoads[] and valid sectionName
    for (const m of parsed.model.members) {
      assert.ok(m.sectionName && validProfileIds.has(m.sectionName), `Unknown Frame2D section ${m.sectionName}`);
      const isDeck = /^D\d+$/.test(m.id);
      if (isDeck) {
        assert.equal(m.kind, 'frame');
        const dists = getMemberDistLoads(m);
        assert.equal(dists.length, 1);
        assert.equal(dists[0].w1_kNm, BRIDGE_CAPSTONE_SPEC.pedestrianUdl_kNm);
      } else {
        assert.equal(m.kind, 'truss', `Non-deck member ${m.id} must be truss (including DG1/DG2 diagonals)`);
        assert.equal(m.releaseStart, true);
        assert.equal(m.releaseEnd, true);
      }
    }

    // Re-solving the validated Frame2D model yields identical equilibrium & deflection
    const directSolve = solveFrame2D(built.model);
    const roundTripSolve = solveFrame2D(parsed.model);
    assert.equal(roundTripSolve.ok, true);
    assert.ok(Math.abs(roundTripSolve.maxDisp_mm - directSolve.maxDisp_mm) < 1e-6);
    assert.ok(Math.abs((roundTripSolve.nodeResults['B0']?.ry_kN ?? 0) - 35) < 0.2);
    assert.ok(Math.abs((roundTripSolve.nodeResults['B4']?.ry_kN ?? 0) - 35) < 0.2);
  }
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

  const initialStore = emptyCityStore();
  const p = initialProgress('engineer', 4);
  const mastery = emptyMasteryStore();

  const beforeLandmarks = evaluatePersonalCityLandmarks(p, mastery, initialStore);
  assert.equal(beforeLandmarks.find((l) => l.spec.id === 'city_bridge')?.unlocked, false);

  const saved = savePassedBridgeToCity(initialStore, passing, '2026-12-25T12:00:00Z');
  assert.equal(saved.saved, true);
  assert.ok(saved.store.unlockedLandmarkIds.includes('city_bridge'));
  assert.ok(saved.store.savedBridge);

  const serialized = JSON.stringify(setCitySimpleMode(saved.store, true));
  const rehydrated = CityStoreSchema.parse(JSON.parse(serialized));
  assert.equal(rehydrated.simpleMode, true);
  assert.equal(rehydrated.savedBridge?.config.topology, 'pratt_truss');

  const afterLandmarks = evaluatePersonalCityLandmarks(p, mastery, rehydrated);
  assert.equal(afterLandmarks.find((l) => l.spec.id === 'city_bridge')?.unlocked, true);
  assert.equal(afterLandmarks.find((l) => l.spec.id === 'city_bridge')?.unlockedVia, 'capstone');
});

test('Phase 6 verified interactive labs unlock their corresponding Personal City landmarks via ilab_* itemKey evidence', () => {
  const p = initialProgress('exam', 4);
  for (const lm of PERSONAL_CITY_LANDMARKS) {
    if (lm.practiceAction.kind !== 'interactive_lab') continue;
    const exId = lm.practiceAction.exerciseId;
    const exSpec = INTERACTIVE_EXERCISE_MAP[exId];
    assert.ok(exSpec, `Missing exercise ${exId}`);

    const mastery = {
      ...emptyMasteryStore(),
      evidence: [
        {
          id: `ev_${lm.id}`,
          skillId: 'unrelated_skill',
          missionId: exSpec.linkedItem.id,
          itemKey: `ilab_${exId}`,
          ok: true,
          hintUsed: false,
          elapsedMs: 6500,
          suspectedGuess: false,
          isFreshItem: true,
          source: 'interactive' as const,
          answeredAt: '2026-12-27T10:00:00Z',
        },
      ],
    };

    const evaluated = evaluatePersonalCityLandmarks(p, mastery, emptyCityStore());
    assert.equal(
      evaluated.find((item) => item.spec.id === lm.id)?.unlocked,
      true,
      `Completing interactive lab ${exId} should unlock landmark ${lm.id}`
    );
  }
});
