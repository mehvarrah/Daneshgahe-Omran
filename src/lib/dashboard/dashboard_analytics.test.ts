import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAcademicBalanceSlices,
  buildExamTrendSeries,
  buildFacultyMasterySummary,
  buildStudentActivity14d,
  escapeCsvCell,
  formatAdminUsersCsv,
} from './dashboard_analytics';

describe('dashboard_analytics pure helpers', () => {
  it('buckets 14-day student activity accurately in chronological UTC order', () => {
    const now = new Date('2026-05-14T15:00:00.000Z');
    const series = buildStudentActivity14d({
      now,
      examDates: ['2026-05-14T08:00:00.000Z', '2026-05-14T11:30:00.000Z', '2026-04-01T10:00:00.000Z'],
      libraryDates: ['2026-05-12T09:00:00.000Z', 'invalid-date'],
      lessonDates: ['2026-05-14T12:00:00.000Z', '2026-05-01T12:00:00.000Z'],
    });

    assert.equal(series.length, 14);
    assert.equal(series[0].day, '2026-05-01');
    assert.equal(series[0].lessons, 1);
    assert.equal(series[0].total, 1);

    const may12 = series.find((d) => d.day === '2026-05-12');
    assert.ok(may12);
    assert.equal(may12.library, 1);
    assert.equal(may12.total, 1);

    const last = series[series.length - 1];
    assert.equal(last.day, '2026-05-14');
    assert.equal(last.exams, 2);
    assert.equal(last.lessons, 1);
    assert.equal(last.total, 3);
  });

  it('computes exam score trends, averages, best score, and 60% pass rate safely', () => {
    const empty = buildExamTrendSeries([]);
    assert.equal(empty.totalAttempts, 0);
    assert.equal(empty.averagePct, 0);
    assert.deepEqual(empty.points, []);

    const summary = buildExamTrendSeries([
      { id: '2', examId: 'ex_2', examKind: 'chapter', attemptedAt: '2026-05-12T10:00:00Z', score: 8, total: 10 },
      { id: '1', examId: 'ex_1', examKind: 'chapter', attemptedAt: '2026-05-10T10:00:00Z', score: 5, total: 10 },
      { id: '3', examId: 'ex_3', examKind: 'chapter', attemptedAt: '2026-05-14T10:00:00Z', score: 10, total: 10 },
      { id: 'bad', examId: 'ex_bad', examKind: 'chapter', attemptedAt: '2026-05-14T10:00:00Z', score: 2, total: 0 },
    ]);

    assert.equal(summary.totalAttempts, 3);
    assert.deepEqual(
      summary.points.map((p) => p.id),
      ['1', '2', '3']
    );
    assert.deepEqual(
      summary.points.map((p) => p.scorePct),
      [50, 80, 100]
    );
    assert.equal(summary.averagePct, 77);
    assert.equal(summary.bestPct, 100);
    assert.equal(summary.passRatePct, 67);
  });

  it('ranks faculties and picks topFaculty & focusCandidate correctly', () => {
    const summary = buildFacultyMasterySummary([
      { id: 'fac01', code: 'F01', titleFa: 'استاتیک', titleEn: 'Statics', completedCount: 2, activeLessons: 10, percent: 20 },
      { id: 'fac07', code: 'F07', titleFa: 'زلزله', titleEn: 'Earthquake', completedCount: 10, activeLessons: 10, percent: 100 },
      { id: 'fac03', code: 'F03', titleFa: 'مقاومت', titleEn: 'Strength', completedCount: 0, activeLessons: 10, percent: 0 },
    ]);

    assert.equal(summary.startedCount, 2);
    assert.equal(summary.masteredCount, 1);
    assert.equal(summary.topFaculty?.id, 'fac07');
    assert.equal(summary.focusCandidate?.id, 'fac01');
    assert.equal(summary.overallPercent, 40);
  });

  it('builds academic balance slices without NaN on zero total', () => {
    const empty = buildAcademicBalanceSlices({ lessons: 0, exams: 0, bookmarks: 0, notes: 0, projects: 0 });
    assert.equal(empty.total, 0);
    assert.ok(empty.slices.every((s) => s.sharePct === 0));

    const filled = buildAcademicBalanceSlices({ lessons: 10, exams: 5, bookmarks: 3, notes: 2, projects: 0 });
    assert.equal(filled.total, 20);
    assert.equal(filled.slices[0].sharePct, 50);
    assert.equal(filled.slices[1].sharePct, 25);
  });

  it('neutralizes CSV formula injection payloads and preserves UTF-8 BOM', () => {
    assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
    assert.equal(escapeCsvCell('+SUM(A1:A2)'), `'+SUM(A1:A2)`);
    assert.equal(escapeCsvCell('-2+3'), `'-2+3`);
    assert.equal(escapeCsvCell('@HYPERLINK("http://evil")'), `"'@HYPERLINK(""http://evil"")"`);
    assert.equal(escapeCsvCell('  =1+1'), `'  =1+1`);
    assert.equal(escapeCsvCell('عمران, دانشجو'), '"عمران, دانشجو"');

    const csv = formatAdminUsersCsv([
      {
        id: 'u1',
        email: 'student@example.com',
        displayName: '=HYPERLINK("http://evil.test","click")',
        role: 'student',
        status: 'active',
        emailVerified: true,
        completedLessonsCount: 4,
        examAttemptsCount: 2,
        libraryItemsCount: 3,
        journeyXp: 120,
        activeSessionsCount: 1,
        createdAt: '2026-05-01T00:00:00Z',
        lastLoginAt: '2026-05-14T00:00:00Z',
      },
    ]);

    assert.ok(csv.startsWith('\uFEFFid,email,display_name,'));
    assert.ok(csv.includes(`"'=HYPERLINK(""http://evil.test"",""click"")"`));
  });
});
