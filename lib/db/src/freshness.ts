/**
 * Provider-neutral freshness contract for database write-authority candidates.
 *
 * Status: CONTRACT ONLY. This module is intentionally not wired into
 * `probeCandidate()` yet. No component currently produces a `FreshnessRecord`
 * (the periodic full mirror in dbBackupSync writes no watermark), so enforcing
 * the gate at runtime today would simply block every standby. See
 * HOSTING_AUDIT_AND_FAILOVER_PLAN.md and claude/reports.md (Task 001).
 *
 * A reachable connection plus `products`/`orders` tables is NOT proof that a
 * candidate holds current data. This module classifies a candidate from
 * observable evidence and fails closed: anything missing, stale, mismatched,
 * or unknown cannot become a write authority.
 */

export type FreshnessState =
  | "authoritative"
  | "standby-synchronized"
  | "standby-stale"
  | "standby-empty"
  | "standby-schema-only"
  | "standby-unknown"
  | "promotion-blocked";

/** Evidence written by a replication/sync system. No secrets, URLs or row data. */
export interface FreshnessRecord {
  sourceSnapshotId: string;
  targetSnapshotId: string;
  /** ISO-8601 time of the last successful sync/replay. */
  lastSuccessfulSyncAt: string;
  schemaVersion: string;
  /** true = row counts and checksums matched; false = mismatch; null = not compared. */
  rowCountsAndChecksumsMatch: boolean | null;
  /** Replication lag or equivalent watermark in ms; null when not observable. */
  lagMs: number | null;
}

/** What a probe can observe directly on the candidate itself. */
export interface CandidateObservation {
  /** true only for the configured authority (highest-priority candidate). */
  isConfiguredAuthority: boolean;
  /** Required transactional tables found on the candidate. */
  tablesPresent: Readonly<Record<string, boolean>>;
  /** Row counts of the required tables; null when not counted. */
  rowCounts: Readonly<Record<string, number | null>> | null;
  record: FreshnessRecord | null;
}

export interface FreshnessPolicy {
  requiredTables: readonly string[];
  expectedSchemaVersion: string;
  maxSyncAgeMs: number;
  maxLagMs: number;
  now: number;
}

export interface FreshnessVerdict {
  state: FreshnessState;
  reasons: string[];
}

function blocked(state: FreshnessState, reason: string): FreshnessVerdict {
  return { state, reasons: [reason] };
}

/**
 * Classify a candidate. Never throws; malformed evidence is `standby-unknown`
 * or `promotion-blocked`, never accepted.
 */
export function classifyCandidate(
  observation: CandidateObservation,
  policy: FreshnessPolicy,
): FreshnessVerdict {
  if (observation.isConfiguredAuthority) {
    return { state: "authoritative", reasons: ["configured authority"] };
  }

  const missing = policy.requiredTables.filter((t) => observation.tablesPresent[t] !== true);
  if (missing.length === policy.requiredTables.length) {
    return blocked("standby-empty", `no required tables present (${missing.join(", ")})`);
  }
  if (missing.length > 0) {
    return blocked("promotion-blocked", `missing required tables: ${missing.join(", ")}`);
  }

  const counts = observation.rowCounts;
  if (!counts) return blocked("standby-unknown", "row counts not observed");
  const observed = policy.requiredTables.map((t) => counts[t]);
  if (observed.some((n) => typeof n !== "number" || !Number.isFinite(n) || n < 0)) {
    return blocked("standby-unknown", "row counts incomplete or invalid");
  }
  if (observed.every((n) => n === 0)) {
    return blocked("standby-schema-only", "required tables exist but contain no rows");
  }

  const record = observation.record;
  if (!record) return blocked("standby-unknown", "no freshness record");
  if (!record.sourceSnapshotId || !record.targetSnapshotId) {
    return blocked("standby-unknown", "snapshot identity missing");
  }
  if (record.schemaVersion !== policy.expectedSchemaVersion) {
    return blocked("promotion-blocked", "schema version mismatch");
  }
  if (record.rowCountsAndChecksumsMatch === false) {
    return blocked("standby-stale", "row/checksum comparison failed");
  }
  if (record.rowCountsAndChecksumsMatch === null) {
    return blocked("standby-unknown", "row/checksum comparison not performed");
  }

  const syncedAt = Date.parse(record.lastSuccessfulSyncAt);
  if (!Number.isFinite(syncedAt)) return blocked("standby-unknown", "last sync time invalid");
  if (syncedAt > policy.now) return blocked("standby-unknown", "last sync time is in the future");
  if (policy.now - syncedAt > policy.maxSyncAgeMs) {
    return blocked("standby-stale", "last successful sync is too old");
  }
  if (record.lagMs === null || !Number.isFinite(record.lagMs) || record.lagMs < 0) {
    return blocked("standby-unknown", "lag/watermark not observable");
  }
  if (record.lagMs > policy.maxLagMs) {
    return blocked("standby-stale", "replication lag exceeds limit");
  }

  return { state: "standby-synchronized", reasons: ["freshness contract satisfied"] };
}

/**
 * A candidate may receive writes only if it is the configured authority, or it
 * is verified synchronized AND an operator explicitly approved promotion.
 * A successful connection never qualifies on its own.
 */
export function mayReceiveWrites(
  verdict: FreshnessVerdict,
  operatorApprovedPromotion: boolean,
): boolean {
  if (verdict.state === "authoritative") return true;
  return verdict.state === "standby-synchronized" && operatorApprovedPromotion === true;
}
