import { computeFreeTiles, findAvailablePairs, getTileGroup, type Tile } from '@/game/mahjongLogic';
import { shuffleArray, type SeedInput } from '@/utils/random';

export function shuffleBoard(tiles: Tile[], seed?: SeedInput): Tile[] {
  const tileTypes: string[] = [];
  let activeCount = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (!tiles[i].isMatched) {
      activeCount += 1;
      tileTypes.push(tiles[i].tileType);
    }
  }

  if (activeCount < 2) {
    return computeFreeTiles(tiles);
  }

  // Start with original board as the fallback candidate
  let candidateTiles = computeFreeTiles(tiles);

  for (let attempt = 0; attempt < 24; attempt += 1) {
    const shuffleSeed = seed !== undefined ? `${seed}-${attempt}` : undefined;
    const shuffledTypes = shuffleArray(tileTypes, shuffleSeed);
    let typeIndex = 0;

    const shuffledBoard = tiles.map((tile) => {
      if (tile.isMatched) {
        return { ...tile, isSelected: false };
      }

      const nextTile = {
        ...tile,
        tileType: shuffledTypes[typeIndex],
        symbolKey: shuffledTypes[typeIndex],
        group: getTileGroup(shuffledTypes[typeIndex]),
        isSelected: false,
      };

      typeIndex += 1;
      return nextTile;
    });

    // Always persist the last attempt so we never return the original stuck board
    candidateTiles = computeFreeTiles(shuffledBoard);
    if (findAvailablePairs(candidateTiles).length > 0) {
      break;
    }
  }

  return candidateTiles;
}
