import { describe, expect, it } from "vitest";
import {
  classifyCandidate,
  mayReceiveWrites,
  type CandidateObservation,
  type FreshnessPolicy,
  type FreshnessRecord,
} from "../src/freshness";

const NOW = Date.parse("2026-12-14T00:00:00Z");
const policy: FreshnessPolicy = {
  requiredTables: ["products", "orders"],
  expectedSchemaVersion: "v1",
  maxSyncAgeMs: 10 * 60_000,
  maxLagMs: 5_000,
  now: NOW,
};

const goodRecord: FreshnessRecord = {
  sourceSnapshotId: "src-1",
  targetSnapshotId: "tgt-1",
  lastSuccessfulSyncAt: new Date(NOW - 60_000).toISOString(),
  schemaVersion: "v1",
  rowCountsAndChecksumsMatch: true,
  lagMs: 100,
};

function standby(over: Partial<CandidateObservation> = {}): CandidateObservation {
  return {
    isConfiguredAuthority: false,
    tablesPresent: { products: true, orders: true },
    rowCounts: { products: 70, orders: 12 },
    record: goodRecord,
    ...over,
  };
}

describe("candidate freshness contract (fail closed)", () => {
  it("keeps the configured authority writable", () => {
    const v = classifyCandidate(standby({ isConfiguredAuthority: true, record: null, rowCounts: null }), policy);
    expect(v.state).toBe("authoritative");
    expect(mayReceiveWrites(v, false)).toBe(true);
  });

  it("an empty candidate (no tables) cannot become a write authority", () => {
    const v = classifyCandidate(standby({ tablesPresent: {}, rowCounts: null, record: null }), policy);
    expect(v.state).toBe("standby-empty");
    expect(mayReceiveWrites(v, true)).toBe(false);
  });

  it("a schema-only candidate cannot become a write authority", () => {
    const v = classifyCandidate(standby({ rowCounts: { products: 0, orders: 0 } }), policy);
    expect(v.state).toBe("standby-schema-only");
    expect(mayReceiveWrites(v, true)).toBe(false);
  });

  it("a candidate with only some required tables is blocked", () => {
    const v = classifyCandidate(standby({ tablesPresent: { products: true } }), policy);
    expect(v.state).toBe("promotion-blocked");
    expect(mayReceiveWrites(v, true)).toBe(false);
  });

  it("unknown lag or missing record cannot become a write authority", () => {
    const noLag = classifyCandidate(standby({ record: { ...goodRecord, lagMs: null } }), policy);
    const noRecord = classifyCandidate(standby({ record: null }), policy);
    const noCounts = classifyCandidate(standby({ rowCounts: null }), policy);
    for (const v of [noLag, noRecord, noCounts]) {
      expect(v.state).toBe("standby-unknown");
      expect(mayReceiveWrites(v, true)).toBe(false);
    }
  });

  it("an unperformed or failed checksum comparison is not accepted", () => {
    const failed = classifyCandidate(standby({ record: { ...goodRecord, rowCountsAndChecksumsMatch: false } }), policy);
    const skipped = classifyCandidate(standby({ record: { ...goodRecord, rowCountsAndChecksumsMatch: null } }), policy);
    expect(failed.state).toBe("standby-stale");
    expect(skipped.state).toBe("standby-unknown");
    expect(mayReceiveWrites(failed, true) || mayReceiveWrites(skipped, true)).toBe(false);
  });

  it("a stale sync or excessive lag cannot become a write authority", () => {
    const old = classifyCandidate(
      standby({ record: { ...goodRecord, lastSuccessfulSyncAt: new Date(NOW - 11 * 60_000).toISOString() } }),
      policy,
    );
    const lagging = classifyCandidate(standby({ record: { ...goodRecord, lagMs: 6_000 } }), policy);
    expect(old.state).toBe("standby-stale");
    expect(lagging.state).toBe("standby-stale");
    expect(mayReceiveWrites(old, true) || mayReceiveWrites(lagging, true)).toBe(false);
  });

  it("rejects an invalid or future sync time and a schema mismatch", () => {
    const bad = classifyCandidate(standby({ record: { ...goodRecord, lastSuccessfulSyncAt: "not-a-date" } }), policy);
    const future = classifyCandidate(
      standby({ record: { ...goodRecord, lastSuccessfulSyncAt: new Date(NOW + 60_000).toISOString() } }),
      policy,
    );
    const schema = classifyCandidate(standby({ record: { ...goodRecord, schemaVersion: "v0" } }), policy);
    expect(bad.state).toBe("standby-unknown");
    expect(future.state).toBe("standby-unknown");
    expect(schema.state).toBe("promotion-blocked");
  });

  it("accepts a synchronized standby only with explicit operator approval", () => {
    const v = classifyCandidate(standby(), policy);
    expect(v.state).toBe("standby-synchronized");
    expect(mayReceiveWrites(v, false)).toBe(false);
    expect(mayReceiveWrites(v, true)).toBe(true);
  });
});
