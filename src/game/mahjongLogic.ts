export interface Tile {
  id: string;
  tileType: string;
  symbolKey: string;
  group?: 'flower' | 'season';
  x: number;
  y: number;
  z: number;
  layer: number;
  row: number;
  col: number;
  isMatched: boolean;
  isSelected: boolean;
  isFree: boolean;
}

const SIDE_EPSILON = 0.01;
const TOP_OVERLAP_ROW = 1;
const TOP_OVERLAP_COL = 1;
const SIDE_OVERLAP_ROW = 0.5;
const SIDE_OVERLAP_COL = 1;
const POSITION_SCALE = 2;

type TileBuckets = Map<string, Tile[]>;

function isTileActive(tile: Tile): boolean {
  return !tile.isMatched;
}

export function getTileGroup(symbolKey: string): Tile['group'] {
  if (symbolKey.startsWith('flower_')) {
    return 'flower';
  }

  if (symbolKey.startsWith('season_')) {
    return 'season';
  }

  return undefined;
}

function getPositionKey(y: number, x: number): string {
  return `${Math.round(y * POSITION_SCALE)}:${Math.round(x * POSITION_SCALE)}`;
}

function getScaledPosition(tile: Tile): { y: number; x: number } {
  return {
    y: Math.round(tile.y * POSITION_SCALE),
    x: Math.round(tile.x * POSITION_SCALE),
  };
}

function buildTileBuckets(tiles: Tile[]): TileBuckets {
  const buckets: TileBuckets = new Map();

  for (const tile of tiles) {
    if (!isTileActive(tile)) {
      continue;
    }

    const key = getPositionKey(tile.y, tile.x);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.push(tile);
    } else {
      buckets.set(key, [tile]);
    }
  }

  return buckets;
}

function getNearbyTiles(tile: Tile, buckets: TileBuckets, rowRadius: number, colRadius: number): Tile[] {
  const center = getScaledPosition(tile);
  const ySteps = Math.ceil(rowRadius * POSITION_SCALE);
  const xSteps = Math.ceil(colRadius * POSITION_SCALE);
  const candidates: Tile[] = [];

  for (let y = center.y - ySteps; y <= center.y + ySteps; y += 1) {
    for (let x = center.x - xSteps; x <= center.x + xSteps; x += 1) {
      const bucket = buckets.get(`${y}:${x}`);
      if (bucket) {
        candidates.push(...bucket);
      }
    }
  }

  return candidates;
}

// ⚡ Bolt: Consolidated freeness check to avoid allocating intermediate arrays in getNearbyTiles
// This single-pass grid traversal significantly improves computeFreeTiles performance.
function checkTileFreeness(tile: Tile, buckets: TileBuckets): boolean {
  const center = getScaledPosition(tile);
  const ySteps = Math.ceil(SIDE_OVERLAP_ROW * POSITION_SCALE);
  const xSteps = Math.ceil(SIDE_OVERLAP_COL * POSITION_SCALE);

  let blockedLeft = false;
  let blockedRight = false;

  for (let y = center.y - ySteps; y <= center.y + ySteps; y += 1) {
    for (let x = center.x - xSteps; x <= center.x + xSteps; x += 1) {
      const bucket = buckets.get(`${y}:${x}`);
      if (!bucket) continue;

      for (let i = 0; i < bucket.length; i += 1) {
        const candidate = bucket[i];
        if (candidate.id === tile.id || !isTileActive(candidate)) {
          continue;
        }

        // Top blocker check (exact x, y coordinate overlay at a higher z-index)
        if (
          candidate.z > tile.z &&
          candidate.x === tile.x &&
          candidate.y === tile.y
        ) {
          return false;
        }

        // Side blocker check (same z-index, overlapping row, blocking left/right column)
        if (candidate.z === tile.z) {
          const rowOverlap = Math.abs(candidate.y - tile.y) <= SIDE_OVERLAP_ROW;
          if (rowOverlap) {
            const columnDistance = candidate.x - tile.x;
            if (columnDistance < -SIDE_EPSILON && Math.abs(columnDistance) <= SIDE_OVERLAP_COL) {
              blockedLeft = true;
            } else if (columnDistance > SIDE_EPSILON && Math.abs(columnDistance) <= SIDE_OVERLAP_COL) {
              blockedRight = true;
            }
          }
        }

        // Early exit if both left and right are blocked
        if (blockedLeft && blockedRight) {
          return false;
        }
      }
    }
  }

  return !(blockedLeft && blockedRight);
}

// Left hasTopBlocker for getHintPair which still uses it
function hasTopBlocker(tile: Tile, buckets: TileBuckets): boolean {
  return getNearbyTiles(tile, buckets, 0, 0).some(
    (candidate) =>
      candidate.id !== tile.id &&
      candidate.z > tile.z &&
      candidate.x === tile.x &&
      candidate.y === tile.y,
  );
}

// Left hasSideBlocker for getHintPair which still uses it
function hasSideBlocker(tile: Tile, buckets: TileBuckets, direction: 'left' | 'right'): boolean {
  return getNearbyTiles(tile, buckets, SIDE_OVERLAP_ROW, SIDE_OVERLAP_COL).some((candidate) => {
    if (candidate.id === tile.id || !isTileActive(candidate) || candidate.z !== tile.z) {
      return false;
    }

    const rowOverlap = Math.abs(candidate.y - tile.y) <= SIDE_OVERLAP_ROW;
    const columnDistance = candidate.x - tile.x;
    const blocksLeft = direction === 'left' && columnDistance < -SIDE_EPSILON && Math.abs(columnDistance) <= SIDE_OVERLAP_COL;
    const blocksRight = direction === 'right' && columnDistance > SIDE_EPSILON && Math.abs(columnDistance) <= SIDE_OVERLAP_COL;
    return rowOverlap && (blocksLeft || blocksRight);
  });
}

export function computeFreeTiles(tiles: Tile[]): Tile[] {
  const buckets = buildTileBuckets(tiles);

  // ⚡ Bolt: Replaced Array.prototype.map with pre-allocated array and for loop for performance
  const result = new Array(tiles.length);

  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i];

    if (tile.isMatched) {
      if (!tile.isFree && !tile.isSelected) {
        result[i] = tile;
      } else {
        result[i] = { ...tile, isFree: false, isSelected: false };
      }
      continue;
    }

    const isFree = checkTileFreeness(tile, buckets);

    if (tile.isFree === isFree) {
      result[i] = tile;
    } else {
      result[i] = { ...tile, isFree };
    }
  }

  return result;
}

export function areTilesMatching(tileA: Tile, tileB: Tile): boolean {
  if (tileA.id === tileB.id) {
    return false;
  }

  const groupA = tileA.group ?? getTileGroup(tileA.symbolKey ?? tileA.tileType);
  const groupB = tileB.group ?? getTileGroup(tileB.symbolKey ?? tileB.tileType);

  if (groupA === 'flower' && groupB === 'flower') {
    return true;
  }

  if (groupA === 'season' && groupB === 'season') {
    return true;
  }

  return (tileA.symbolKey ?? tileA.tileType) === (tileB.symbolKey ?? tileB.tileType);
}

export function findAvailablePairs(tiles: Tile[]): [string, string][] {
  const computedTiles = computeFreeTiles(tiles).filter((tile) => tile.isFree && !tile.isMatched);
  const pairs: [string, string][] = [];

  const buckets = new Map<string, Tile[]>();

  for (const tile of computedTiles) {
    const group = tile.group ?? getTileGroup(tile.symbolKey ?? tile.tileType);
    let key: string;

    if (group === 'flower') {
      key = 'group:flower';
    } else if (group === 'season') {
      key = 'group:season';
    } else {
      key = `exact:${tile.symbolKey ?? tile.tileType}`;
    }

    const bucket = buckets.get(key);
    if (bucket) {
      bucket.push(tile);
    } else {
      buckets.set(key, [tile]);
    }
  }

  for (const bucket of buckets.values()) {
    for (let i = 0; i < bucket.length; i += 1) {
      for (let j = i + 1; j < bucket.length; j += 1) {
        if (bucket[i].id !== bucket[j].id) {
          pairs.push([bucket[i].id, bucket[j].id]);
        }
      }
    }
  }

  return pairs;
}

export function isBoardStuck(tiles: Tile[]): boolean {
  if (isBoardCleared(tiles)) {
    return false;
  }

  return findAvailablePairs(tiles).length === 0;
}

export function isBoardCleared(tiles: Tile[]): boolean {
  return tiles.every((tile) => tile.isMatched);
}

export function getHintPair(tiles: Tile[]): [string, string] | null {
  const pairsFound = findAvailablePairs(tiles);
  if (pairsFound.length === 0) {
    return null;
  }

  const computedTiles = computeFreeTiles(tiles);
  let bestPair: [string, string] | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;

  let freeActiveTilesCount = 0;
  for (let i = 0; i < computedTiles.length; i++) {
    if (computedTiles[i].isFree && !computedTiles[i].isMatched) {
      freeActiveTilesCount++;
    }
  }

  const initialBuckets = buildTileBuckets(computedTiles);

  for (let p = 0; p < pairsFound.length; p++) {
    const pair = pairsFound[p];

    let t1: Tile | undefined;
    let t2: Tile | undefined;
    for (let i = 0; i < computedTiles.length; i++) {
      if (computedTiles[i].id === pair[0]) t1 = computedTiles[i];
      if (computedTiles[i].id === pair[1]) t2 = computedTiles[i];
    }

    if (!t1 || !t2) continue;

    const key1 = getPositionKey(t1.y, t1.x);
    const key2 = getPositionKey(t2.y, t2.x);

    const bucket1 = initialBuckets.get(key1) || [];
    const bucket2 = initialBuckets.get(key2) || [];

    initialBuckets.set(key1, bucket1.filter(t => t.id !== t1!.id));
    if (key1 === key2) {
      initialBuckets.set(key1, (initialBuckets.get(key1) || []).filter(t => t.id !== t2!.id));
    } else {
      initialBuckets.set(key2, bucket2.filter(t => t.id !== t2!.id));
    }

    t1.isMatched = true;
    t2.isMatched = true;

    const nearby1 = getNearbyTiles(t1, initialBuckets, SIDE_OVERLAP_ROW, SIDE_OVERLAP_COL);
    const nearby2 = getNearbyTiles(t2, initialBuckets, SIDE_OVERLAP_ROW, SIDE_OVERLAP_COL);

    const candidatesToCheck = new Set<Tile>();
    for (let i = 0; i < nearby1.length; i++) {
      if (!nearby1[i].isMatched) candidatesToCheck.add(nearby1[i]);
    }
    for (let i = 0; i < nearby2.length; i++) {
      if (!nearby2[i].isMatched) candidatesToCheck.add(nearby2[i]);
    }

    let nextFreeTilesCount = freeActiveTilesCount - 2;

    for (const tile of candidatesToCheck) {
      if (tile.isFree) nextFreeTilesCount--;

      const blockedAbove = hasTopBlocker(tile, initialBuckets);
      const blockedLeft = hasSideBlocker(tile, initialBuckets, 'left');
      const blockedRight = hasSideBlocker(tile, initialBuckets, 'right');
      const isFree = !blockedAbove && (!blockedLeft || !blockedRight);

      if (isFree) nextFreeTilesCount++;
    }

    t1.isMatched = false;
    t2.isMatched = false;
    initialBuckets.set(key1, bucket1);
    initialBuckets.set(key2, bucket2);

    const score = nextFreeTilesCount - freeActiveTilesCount;
    if (score > bestScore) {
      bestScore = score;
      bestPair = pair;
    }
  }

  return bestPair;
}

export function calculateMatchScore(basePoints: number, comboMultiplier: number): number {
  return Math.round(basePoints * comboMultiplier);
}

/**
 * Returns the new combo multiplier after a match.
 * - If more than 3 seconds elapsed since the last match → reset to 1.0
 * - Otherwise → increase by 0.5, capped at 2.5
 */
export function getNewComboMultiplier(currentMultiplier: number, timeSinceLastMs: number): number {
  if (timeSinceLastMs > 3000) {
    return 1.0;
  }
  return Math.min(currentMultiplier + 0.5, 2.5);
}

/**
 * Full end-of-level bonus calculation.
 */
export function calculateFinalScore(
  runningScore: number,
  timeRemaining: number,
  hintsUsed: number,
  reshufflesUsed: number,
  undosUsed: number,
  allCleared: boolean,
): number {
  const clearBonus = allCleared ? 500 : 0;
  const hintBonus = hintsUsed === 0 ? 300 : 0;
  const shuffleBonus = reshufflesUsed === 0 ? 200 : 0;
  const undoBonus = undosUsed === 0 ? 100 : 0;
  const timeBonus = Math.floor(timeRemaining) * 50;
  return runningScore + clearBonus + hintBonus + shuffleBonus + undoBonus + timeBonus;
}

/** Legacy helper kept for backward compat (level complete screen legacy call). */
export function calculateScore(timeRemaining: number, hintsUsed: number, reshufflesUsed: number): number {
  const unusedHints = Math.max(0, 3 - hintsUsed);
  const reshuffleBonus = reshufflesUsed === 0 ? 200 : 0;
  return 1000 + Math.max(0, Math.floor(timeRemaining)) * 10 + unusedHints * 50 + reshuffleBonus;
}
