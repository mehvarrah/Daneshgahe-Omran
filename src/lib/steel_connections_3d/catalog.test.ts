import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampStepIndex,
  computeBoltDisassembly,
  computeExplodeStages,
  computeResponsiveFov,
  computeResponsiveOrthoHalfH,
  computeStudioLayoutTier,
  CONNECTION_CATEGORIES,
  filterConnections,
  getAdjacentConnectionId,
  getConnectionById,
  getDefaultCompletedStep,
  getRecommended3DConnectionForTab,
  smoothstep,
  STEEL_CONNECTIONS_CATALOG,
} from './catalog';

describe('Steel Connections 3D Catalog & Kinematics', () => {
  it('contains all 19 AISC connections with unique IDs and complete bilingual fields', () => {
    assert.equal(STEEL_CONNECTIONS_CATALOG.length, 19);
    const ids = new Set<string>();
    const validCats = new Set(CONNECTION_CATEGORIES.map((c) => c.id));

    for (const conn of STEEL_CONNECTIONS_CATALOG) {
      assert.ok(!ids.has(conn.id), `Duplicate connection ID: ${conn.id}`);
      ids.add(conn.id);
      assert.ok(validCats.has(conn.cat), `Invalid category ${conn.cat} on ${conn.id}`);
      assert.ok(conn.nameFa.trim().length > 0, `Missing nameFa on ${conn.id}`);
      assert.ok(conn.nameEn.trim().length > 0, `Missing nameEn on ${conn.id}`);
      assert.ok(conn.codeRef.trim().length > 0, `Missing codeRef on ${conn.id}`);
      assert.ok(conn.steps.length >= 6, `Too few assembly steps on ${conn.id}`);

      for (const s of conn.steps) {
        assert.ok(s.titleFa.trim().length > 0 && s.titleEn.trim().length > 0);
        assert.ok(s.descFa.trim().length > 0 && s.descEn.trim().length > 0);
      }

      assert.ok(conn.behavior.boltsFa.length > 0 && conn.behavior.boltsEn.length > 0);
      assert.ok(conn.behavior.platesFa.length > 0 && conn.behavior.platesEn.length > 0);
      assert.ok(conn.behavior.weldsFa.length > 0 && conn.behavior.weldsEn.length > 0);
      assert.ok(conn.guide.loadPathFa.length > 0 && conn.guide.loadPathEn.length > 0);
      assert.ok(conn.guide.mistakesFa.length > 0 && conn.guide.mistakesEn.length > 0);
    }
  });

  it('covers all 5 engineering categories including RBS Dogbone and Column Base Plate', () => {
    const byCat = new Map<string, number>();
    for (const c of STEEL_CONNECTIONS_CATALOG) {
      byCat.set(c.cat, (byCat.get(c.cat) ?? 0) + 1);
    }
    assert.equal(byCat.get('moment'), 7);
    assert.equal(byCat.get('shear'), 4);
    assert.equal(byCat.get('bracing'), 4);
    assert.equal(byCat.get('splice'), 3);
    assert.equal(byCat.get('base'), 1);

    assert.equal(getConnectionById('rbs-dogbone').id, 'rbs-dogbone');
    assert.equal(getConnectionById('column-base-plate').id, 'column-base-plate');
    assert.equal(getConnectionById('nonexistent-id').id, STEEL_CONNECTIONS_CATALOG[0].id);
  });

  it('filters connections accurately by Persian, English, AISC code, and category', () => {
    assert.equal(filterConnections('').length, 19);
    assert.equal(filterConnections('', 'bracing').length, 4);

    const rbsMatches = filterConnections('dogbone');
    assert.equal(rbsMatches.length, 1);
    assert.equal(rbsMatches[0].id, 'rbs-dogbone');

    const persianBase = filterConnections('صفحه ستون');
    assert.equal(persianBase.length, 1);
    assert.equal(persianBase[0].id, 'column-base-plate');

    const codeMatches = filterConnections('AISC 358');
    assert.ok(codeMatches.length >= 4);
  });

  it('clamps steps and defaults to the completed assembly step safely', () => {
    const conn = getConnectionById('extended-end-plate');
    assert.equal(clampStepIndex(conn, -5), 0);
    assert.equal(clampStepIndex(conn, 999), conn.steps.length - 1);
    assert.equal(getDefaultCompletedStep(conn), conn.steps.length - 2);
  });

  it('computes monotonic 3-stage staggered CAD explosion kinematics', () => {
    assert.equal(smoothstep(0, 1, -0.5), 0);
    assert.equal(smoothstep(0, 1, 0.5), 0.5);
    assert.equal(smoothstep(0, 1, 1.5), 1);

    const atZero = computeExplodeStages(0);
    assert.deepEqual(atZero, { fasteners: 0, plates: 0, members: 0 });

    const atThirty = computeExplodeStages(0.3);
    assert.ok(atThirty.fasteners > atThirty.plates, 'Fasteners should lead plates');
    assert.equal(atThirty.members, 0, 'Primary members stay anchored until 45%');

    const atSixty = computeExplodeStages(0.6);
    assert.equal(atSixty.fasteners, 1);
    assert.ok(atSixty.plates > atSixty.members);
    assert.ok(atSixty.members > 0);

    const atFull = computeExplodeStages(1);
    assert.deepEqual(atFull, { fasteners: 1, plates: 1, members: 1 });
  });

  it('computes 720-degree axial nut unscrewing and washer separation cleanly', () => {
    const rest = computeBoltDisassembly(0);
    assert.equal(rest.bodyTravel, 0);
    assert.equal(rest.nutSpinRad, 0);

    const full = computeBoltDisassembly(1);
    assert.equal(full.bodyTravel, 0.65);
    assert.equal(full.nutTravel, 0.6);
    assert.ok(Math.abs(full.nutSpinRad - Math.PI * 4) < 1e-9);
    assert.ok(full.bodyTravel > full.frontWasherTravel);
    assert.ok(full.nutTravel > full.rearWasherTravel);
  });

  it('maps analytical SteelConnectionsDesignLab tabs to matching 3D connections', () => {
    assert.equal(getRecommended3DConnectionForTab('bolt_group_shear'), 'extended-end-plate');
    assert.equal(getRecommended3DConnectionForTab('weld_throat_eccentric'), 'direct-welded');
    assert.equal(getRecommended3DConnectionForTab('beam_col_panel_zone'), 'doubler-plate');
    assert.equal(getRecommended3DConnectionForTab('base_plate_details'), 'column-base-plate');
  });

  it('computes container-aware layout tiers cleanly across mobile, tablet, faculty, and ultrawide screens', () => {
    assert.equal(computeStudioLayoutTier(360, false), 'compact');
    assert.equal(computeStudioLayoutTier(640, false), 'compact');
    assert.equal(computeStudioLayoutTier(720, false), 'medium');
    assert.equal(computeStudioLayoutTier(920, false), 'medium');
    assert.equal(computeStudioLayoutTier(1140, false), 'wide');
    assert.equal(computeStudioLayoutTier(1060, true), 'wide');
    assert.equal(computeStudioLayoutTier(390, true), 'compact');
  });

  it('adapts perspective FOV and orthographic frustum cleanly for portrait mobile vs landscape screens', () => {
    assert.equal(computeResponsiveFov(40, 1.5), 40);
    assert.equal(computeResponsiveFov(40, 1.0), 40);
    const portraitFov = computeResponsiveFov(40, 0.75);
    assert.ok(portraitFov > 48 && portraitFov <= 62, `Expected widened portrait FOV, got ${portraitFov}`);
    assert.equal(computeResponsiveFov(40, 0.2), 62);

    assert.equal(computeResponsiveOrthoHalfH(2.6, 1.4), 2.6);
    const portraitOrtho = computeResponsiveOrthoHalfH(2.6, 0.75);
    assert.ok(portraitOrtho > 3.2 && portraitOrtho <= 2.6 * 1.65);
  });

  it('cycles adjacent connections seamlessly forward and backward across all 19 models', () => {
    const first = STEEL_CONNECTIONS_CATALOG[0].id;
    const second = STEEL_CONNECTIONS_CATALOG[1].id;
    const last = STEEL_CONNECTIONS_CATALOG[STEEL_CONNECTIONS_CATALOG.length - 1].id;

    assert.equal(getAdjacentConnectionId(first, 1), second);
    assert.equal(getAdjacentConnectionId(first, -1), last);
    assert.equal(getAdjacentConnectionId(last, 1), first);
  });

  it('produces clearly distinct PBR palettes for galvanized zinc vs black oxide fasteners and Light/Dark CAD modes', async () => {
    const { getBoltFinishPalette, CAD_SHADED_LIGHT, CAD_SHADED_DARK } = await import('./builders');
    const zinc = getBoltFinishPalette('zinc');
    const oxide = getBoltFinishPalette('oxide');

    assert.ok(zinc.headColor > oxide.headColor, 'Galvanized zinc heads must be brighter than black oxide');
    assert.ok(zinc.washerColor > oxide.washerColor, 'Galvanized washers must be brighter than black oxide washers');
    assert.ok(zinc.headMetalness - oxide.headMetalness >= 0.4, 'Galvanized must have much stronger metallic sheen');
    assert.ok(oxide.headRoughness - zinc.headRoughness >= 0.35, 'Black oxide must be noticeably more matte than zinc');
    assert.notEqual(CAD_SHADED_LIGHT.column, CAD_SHADED_DARK.column);
    assert.notEqual(CAD_SHADED_LIGHT.plate, CAD_SHADED_DARK.plate);
  });
});
