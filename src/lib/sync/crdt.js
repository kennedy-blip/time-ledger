/**
 * crdt.js — merge semantics for optional sync (spec 6.2).
 *
 * - Scalar fields: LWW registers ordered by (Lamport counter, device ID).
 * - Tags: observed-remove sets (OR-Sets) with unique add tags.
 * - Deletes: tombstones; restoration is an explicit later operation.
 * - Merges are idempotent, commutative, associative and deterministic.
 * - Operations are deduplicated by operationId.
 * - Accepting remote operations advances the local Lamport clock to
 *   max(local, remote) + 1.
 * - A merge producing end <= start keeps the merged values and flags the
 *   entry invalid — never dropped silently.
 */

/**
 * Compare two LWW timestamps (lamport, deviceId): returns > 0 when b wins.
 * Tie-break is lexicographic deviceId comparison (larger wins) — chosen so
 * both implementations order identically.
 */
export function compareLww(a, b) {
  if (a.lamport !== b.lamport) return a.lamport - b.lamport;
  if (a.deviceId === b.deviceId) return 0;
  return a.deviceId < b.deviceId ? -1 : 1;
}

/**
 * LWW register state: { value, lamport, deviceId }.
 * mergeLww keeps the winning write under (lamport, deviceId) order.
 */
export function mergeLww(a, b) {
  if (a === null || a === undefined) return b;
  if (b === null || b === undefined) return a;
  return compareLww(a, b) >= 0 ? a : b;
}

/**
 * OR-Set state: { adds: {addId: tag}, removes: [addId, ...] }.
 * A tag is present when at least one of its addIds is not removed.
 */
export function orSetAdd(state, tag, addId) {
  return {
    adds: { ...state.adds, [addId]: tag },
    removes: [...state.removes]
  };
}

export function orSetRemove(state, tag) {
  // Removes every observed addId of the tag (observed-remove).
  const removes = new Set(state.removes);
  for (const [addId, t] of Object.entries(state.adds)) {
    if (t === tag) removes.add(addId);
  }
  return { adds: { ...state.adds }, removes: [...removes] };
}

export function orSetValue(state) {
  const removed = new Set(state.removes);
  const tags = new Set();
  for (const [addId, tag] of Object.entries(state.adds)) {
    if (!removed.has(addId)) tags.add(tag);
  }
  return [...tags].sort();
}

export function orSetMerge(a, b) {
  const adds = { ...a.adds, ...b.adds };
  const removes = new Set([...a.removes, ...b.removes]);
  return { adds, removes: [...removes] };
}

export function emptyOrSet() {
  return { adds: {}, removes: [] };
}

/**
 * Entry register: scalar fields as LWW registers + tags OR-Set + tombstone.
 * The full merged entry state.
 */
export function emptyEntryState() {
  return {
    description: null,
    startUtcSec: null,
    endUtcSec: null,
    utcOffsetMinutes: null,
    projectId: null,
    clientId: null,
    billable: null,
    notes: null,
    tags: emptyOrSet(),
    tombstone: null
  };
}

/**
 * Apply an operation to an entry state (client side).
 * op kinds: 'scalar' (field, value, lamport, deviceId), 'tag-add',
 * 'tag-remove', 'delete', 'restore'.
 */
export function applyEntryOp(state, op) {
  const next = {
    ...state,
    tags: { adds: { ...state.tags.adds }, removes: [...state.tags.removes] }
  };
  switch (op.kind) {
    case 'scalar': {
      const incoming = { value: op.value, lamport: op.lamport, deviceId: op.deviceId };
      next[op.field] = mergeLww(next[op.field], incoming);
      break;
    }
    case 'tag-add': {
      next.tags = orSetAdd(next.tags, op.tag, op.addId);
      break;
    }
    case 'tag-remove': {
      next.tags = orSetRemove(next.tags, op.tag);
      break;
    }
    case 'delete': {
      next.tombstone = mergeLww(next.tombstone, { value: true, lamport: op.lamport, deviceId: op.deviceId });
      break;
    }
    case 'restore': {
      next.tombstone = mergeLww(next.tombstone, { value: false, lamport: op.lamport, deviceId: op.deviceId });
      break;
    }
    default:
      throw new Error(`unknown entry op kind: ${op.kind}`);
  }
  return next;
}

/**
 * Merge two entry states field-wise (commutative, associative, idempotent).
 */
export function mergeEntryStates(a, b) {
  const merged = {};
  for (const field of [
    'description',
    'startUtcSec',
    'endUtcSec',
    'utcOffsetMinutes',
    'projectId',
    'clientId',
    'billable',
    'notes',
    'tombstone'
  ]) {
    merged[field] = mergeLww(a[field] ?? null, b[field] ?? null);
  }
  merged.tags = orSetMerge(a.tags, b.tags);
  return merged;
}

/**
 * Materialize the plain entry values from a merged state.
 * Returns { fields, tags, deleted, invalid } — invalid means end <= start.
 */
export function materializeEntry(state) {
  const get = (r) => (r ? r.value : null);
  const fields = {
    description: get(state.description),
    startUtcSec: get(state.startUtcSec),
    endUtcSec: get(state.endUtcSec),
    utcOffsetMinutes: get(state.utcOffsetMinutes),
    projectId: get(state.projectId),
    clientId: get(state.clientId),
    billable: get(state.billable),
    notes: get(state.notes)
  };
  const deleted = get(state.tombstone) === true;
  const invalid =
    fields.startUtcSec !== null && fields.endUtcSec !== null && Number(fields.endUtcSec) <= Number(fields.startUtcSec);
  return { fields, tags: orSetValue(state.tags), deleted, invalid };
}

/**
 * Lamport clock helpers.
 */
export function advanceLamport(local, remoteMax) {
  return Math.max(Number(local), Number(remoteMax)) + 1;
}

/**
 * Operation log deduplication by operationId, deterministic order:
 * (lamport, deviceId, operationId).
 */
export class OperationLog {
  constructor() {
    /** @type {Map<string, object>} */
    this.byId = new Map();
  }

  /**
   * @param {Array<object>} ops
   * @returns {number} count of newly accepted operations
   */
  accept(ops) {
    let accepted = 0;
    for (const op of ops) {
      if (this.byId.has(op.operationId)) continue;
      this.byId.set(op.operationId, op);
      accepted += 1;
    }
    return accepted;
  }

  ordered() {
    return [...this.byId.values()].sort((a, b) => {
      if (a.lamport !== b.lamport) return a.lamport - b.lamport;
      if (a.deviceId !== b.deviceId) return a.deviceId < b.deviceId ? -1 : 1;
      return a.operationId < b.operationId ? -1 : a.operationId > b.operationId ? 1 : 0;
    });
  }
}
