import { computeFreeTiles, findAvailablePairs, getTileGroup, type Tile } from '@/game/mahjongLogic';
import { shuffleArray, type SeedInput } from '@/utils/random';

export function shuffleBoard(tiles: Tile[], seed?: SeedInput): Tile[] {
  // [perf] single pass for filtering active tiles and getting types
  const tileTypes: string[] = [];
  for (let i = 0; i < tiles.length; i += 1) {
    if (!tiles[i].isMatched) {
      tileTypes.push(tiles[i].tileType);
    }
  }

  if (tileTypes.length < 2) {
    return computeFreeTiles(tiles);
  }

  // Start with original board as the fallback candidate
  let candidateTiles = computeFreeTiles(tiles);

  for (let attempt = 0; attempt < 24; attempt += 1) {
    const shuffleSeed = seed !== undefined ? `${seed}-${attempt}` : undefined;
    const shuffledTypes = shuffleArray(tileTypes, shuffleSeed);
    let typeIndex = 0;

    // [perf] use for loop and preallocated array instead of map
    const shuffledBoard: Tile[] = new Array(tiles.length);
    for (let i = 0; i < tiles.length; i += 1) {
      const tile = tiles[i];
      if (tile.isMatched) {
        shuffledBoard[i] = { ...tile, isSelected: false };
      } else {
        shuffledBoard[i] = {
          ...tile,
          tileType: shuffledTypes[typeIndex],
          symbolKey: shuffledTypes[typeIndex],
          group: getTileGroup(shuffledTypes[typeIndex]),
          isSelected: false,
        };
        typeIndex += 1;
      }
    }

    // Always persist the last attempt so we never return the original stuck board
    candidateTiles = computeFreeTiles(shuffledBoard);
    if (findAvailablePairs(candidateTiles).length > 0) {
      break;
    }
  }

  return candidateTiles;
}
