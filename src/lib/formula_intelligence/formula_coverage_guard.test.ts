import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { hasFacultyLessonsLoader, loadFacultyLessons } from '../faculty/faculty_lessons_loader';
import { parseFormulaAst } from './formula_ast_parser';
import { resolveSymbolExplanation } from './context_and_explanation';
import { SYMBOL_KNOWLEDGE_MAP, FORMULA_OVERVIEW_CATALOG } from './symbol_knowledge_base';

/**
 * Coverage guard: every symbol in every lesson formula of every faculty
 * (BSc + MSc) must resolve to a verified/contextual Formula Intelligence
 * explanation. A new lesson formula with an unknown symbol fails this test
 * until the symbol is added to the knowledge base or the parser.
 */
const texRe = /\$\$([^$]+)\$\$|\$([^$\n]+)\$/g;
function extractTex(value: unknown, out: Set<string>, seen = new Set<object>()) {
  if (typeof value === 'string') {
    let m: RegExpExecArray | null;
    texRe.lastIndex = 0;
    while ((m = texRe.exec(value))) out.add((m[1] ?? m[2]).trim());
  } else if (Array.isArray(value)) value.forEach((v) => extractTex(v, out, seen));
  else if (value && typeof value === 'object' && !seen.has(value)) {
    seen.add(value);
    Object.values(value).forEach((v) => extractTex(v, out, seen));
  }
}

describe('Formula Intelligence — full university coverage guard', () => {
  it('resolves every symbol in every lesson formula of all 14 faculties', async () => {
    const missing = new Map<string, string>();
    let formulas = 0;
    let tokens = 0;
    for (const fac of UNIVERSITY_FACULTIES) {
      if (!hasFacultyLessonsLoader(fac.id)) continue;
      const lessons = await loadFacultyLessons(fac.id);
      for (const [lessonId, les] of Object.entries(lessons)) {
        const texs = new Set<string>();
        extractTex(les, texs);
        for (const tex of texs) {
          formulas++;
          const parsed = parseFormulaAst(tex);
          for (const tok of parsed.tokens) {
            if (['operator', 'relation', 'delimiter', 'number'].includes(tok.tokenKind)) continue;
            tokens++;
            const res = resolveSymbolExplanation(tok, parsed, {
              facultyId: fac.id,
              lessonId,
              surroundingText: tex,
              fullTex: tex,
            });
            if (res.verificationStatus === 'unverified' && !missing.has(tok.canonicalKey)) {
              missing.set(tok.canonicalKey, `${fac.id}/${lessonId}: ${tex.slice(0, 120)}`);
            }
          }
        }
      }
    }
    assert.ok(formulas > 30000, `expected >30000 lesson formulas, got ${formulas}`);
    assert.ok(tokens > 60000, `expected >60000 symbol tokens, got ${tokens}`);
    assert.deepEqual(
      [...missing.entries()],
      [],
      `uncovered Formula Intelligence symbols:\n${[...missing.entries()].map(([k, v]) => `${k} @ ${v}`).join('\n')}`
    );
  });

  it('has no duplicate canonical symbols and every KB entry renders in KaTeX', () => {
    const seen = new Set<string>();
    for (const [key, entry] of SYMBOL_KNOWLEDGE_MAP) {
      assert.ok(!seen.has(key), `duplicate KB key ${key}`);
      seen.add(key);
      assert.ok(entry.persian_name.trim().length > 0, `${key} missing Persian name`);
      assert.ok(entry.contexts.length > 0, `${key} missing contexts`);
      const html = katex.renderToString(entry.display_tex, { throwOnError: true, strict: false });
      assert.ok(html.includes('katex'), `${key} display_tex does not render`);
    }
    assert.ok(SYMBOL_KNOWLEDGE_MAP.size >= 620);
  });

  it('overview catalog entries are unique and reference known symbols', () => {
    const ids = new Set<string>();
    for (const entry of FORMULA_OVERVIEW_CATALOG) {
      assert.ok(!ids.has(entry.id), `duplicate overview id ${entry.id}`);
      ids.add(entry.id);
      assert.ok(entry.titleFa.trim().length > 0 && entry.overviewFa.trim().length > 0);
    }
  });

  it('parses plain function names, alloy elements, group subscripts and mean-square accents', () => {
    const plain = parseFormulaAst('cos\\alpha = 0.8, sin\\theta = 0.6');
    assert.deepEqual(
      plain.tokens.filter((t) => t.tokenKind === 'function').map((t) => t.baseSymbol),
      ['\\cos', '\\sin']
    );
    const alloy = parseFormulaAst('Cr+Mo+V=0.10\\%, Ni+Cu=0.15\\%, Mn=1.44\\%');
    assert.deepEqual(
      alloy.tokens.filter((t) => t.tokenKind === 'chemical').map((t) => t.baseSymbol),
      ['Cr', 'Mo', 'Ni', 'Cu', 'Mn']
    );
    const group = parseFormulaAst('(u_{\\text{st}})_o');
    assert.ok(!group.tokens.some((t) => t.canonicalKey === 'o'));
    const meanSquare = parseFormulaAst('k=\\frac{1}{2}\\overline{u^2}');
    const u = meanSquare.tokens.find((t) => t.baseSymbol === 'u');
    assert.equal(u?.superscript, '2');
    const joints = parseFormulaAst('D_s = (3m + r) - (3j + c)');
    assert.ok(joints.tokens.some((t) => t.canonicalKey === 'j'));
  });
});
