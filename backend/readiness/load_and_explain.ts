export interface ExplainQueryResult {
  readonly name: string;
  readonly usesIndexScan: boolean;
  readonly executionTimeMs: number;
}

export interface ExplainAuditReport {
  readonly missingIndexes: readonly string[];
  readonly queries: readonly ExplainQueryResult[];
  readonly allPassed: boolean;
}

export async function runPostgresExplainAudit(_dbUrl: string): Promise<ExplainAuditReport> {
  throw new Error('Readiness EXPLAIN audit module is not yet synced from GitHub.');
}
