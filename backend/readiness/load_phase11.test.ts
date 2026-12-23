import assert from 'node:assert/strict';
import test from 'node:test';
import { REQUIRED_PG_INDEXES, runSyntheticHttpLoadBenchmark } from './load_and_explain.ts';

test('Phase 11 Load Benchmark: concurrent dashboard, review, library search, projects & sync burst achieves 0 errors and sub-150ms p95', async () => {
  const report = await runSyntheticHttpLoadBenchmark({
    concurrency: 6,
    iterationsPerUser: 5,
  });

  assert.equal(report.totalRequests, 150);
  assert.equal(report.errorCount, 0);
  assert.ok(report.p95Ms < 150, `Expected p95Ms < 150ms, got ${report.p95Ms}ms`);
  assert.ok(report.requestsPerSecond > 50, `Expected RPS > 50, got ${report.requestsPerSecond}`);
  assert.ok(report.routeMetrics.length >= 5);
  assert.equal(REQUIRED_PG_INDEXES.length, 10);
});
