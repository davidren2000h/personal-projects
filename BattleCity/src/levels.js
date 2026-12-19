// ============================================================
// Level Map Definitions
// ============================================================
import { TILE } from './constants.js';

const B = TILE.BRICK;
const S = TILE.STEEL;
const G = TILE.GRASS;
const W = TILE.WATER;
const _ = TILE.EMPTY;
const H = TILE.BASE;   // headquarters

// Level 1 - Classic layout
const LEVEL_1 = [
    [_, _, _, _, _, _, _, _, _, _, _, _, _],
    [_, _, B, _, _, B, _, B, _, _, B, _, _],
    [_, _, B, _, _, B, _, B, _, _, B, _, _],
    [_, B, B, B, _, B, B, B, _, B, B, B, _],
    [_, _, _, _, _, _, _, _, _, _, _, _, _],
    [B, _, B, _, S, _, _, _, S, _, B, _, B],
    [_, _, B, _, _, _, _, _, _, _, B, _, _],
    [_, _, B, _, _, B, B, B, _, _, B, _, _],
    [_, B, _, _, _, _, _, _, _, _, _, B, _],
    [_, B, _, B, _, _, _, _, _, B, _, B, _],
    [_, B, _, B, _, _, _, _, _, B, _, B, _],
    [_, _, _, B, _, B, _, B, _, B, _, _, _],
    [_, _, _, _, _, B, H, B, _, _, _, _, _]
];

// Level 2 - More steel, water obstacles
const LEVEL_2 = [
    [_, _, _, _, _, _, _, _, _, _, _, _, _],
    [_, S, _, B, _, _, _, _, _, B, _, S, _],
    [_, _, _, B, _, B, _, B, _, B, _, _, _],
    [_, B, B, _, _, _, W, _, _, _, B, B, _],
    [_, _, _, _, S, _, W, _, S, _, _, _, _],
    [B, _, _, B, _, B, _, B, _, B, _, _, B],
    [_, _, G, _, _, _, _, _, _, _, G, _, _],
    [B, _, G, B, _, _, _, _, _, B, G, _, B],
    [_, _, _, _, S, _, _, _, S, _, _, _, _],
    [_, B, B, _, _, _, _, _, _, _, B, B, _],
    [_, _, _, B, _, _, _, _, _, B, _, _, _],
    [_, _, _, B, _, B, _, B, _, B, _, _, _],
    [_, _, _, _, _, B, H, B, _, _, _, _, _]
];

// Level 3 - Dense, challenging
const LEVEL_3 = [
    [_, _, _, _, _, _, _, _, _, _, _, _, _],
    [_, B, S, B, _, S, _, S, _, B, S, B, _],
    [_, _, _, _, _, _, _, _, _, _, _, _, _],
    [B, _, B, _, W, W, _, W, W, _, B, _, B],
    [B, _, _, _, _, _, _, _, _, _, _, _, B],
    [_, _, S, _, B, B, B, B, B, _, S, _, _],
    [_, _, _, _, B, _, _, _, B, _, _, _, _],
    [_, _, S, _, B, B, _, B, B, _, S, _, _],
    [B, _, _, _, _, _, _, _, _, _, _, _, B],
    [B, _, B, _, G, G, _, G, G, _, B, _, B],
    [_, _, _, _, _, _, _, _, _, _, _, _, _],
    [_, B, _, B, _, B, _, B, _, B, _, B, _],
    [_, _, _, _, _, B, H, B, _, _, _, _, _]
];

export const LEVELS = [LEVEL_1, LEVEL_2, LEVEL_3];

/**
 * Get level map data (deep copy). Cycles through available levels.
 */
export function getLevelMap(levelIndex) {
    const template = LEVELS[levelIndex % LEVELS.length];
    return template.map(row => [...row]);
}

/**
 * Get enemy composition for a given level
 */
export function getLevelEnemies(levelIndex) {
    const totalEnemies = 20 + levelIndex * 2;
    const basicRatio = Math.max(0.3, 0.7 - levelIndex * 0.1);
    const fastRatio = Math.min(0.4, 0.2 + levelIndex * 0.05);
    const armoredRatio = 1 - basicRatio - fastRatio;

    const enemies = [];
    const basicCount = Math.round(totalEnemies * basicRatio);
    const fastCount = Math.round(totalEnemies * fastRatio);
    const armoredCount = totalEnemies - basicCount - fastCount;

    for (let i = 0; i < basicCount; i++) enemies.push('BASIC');
    for (let i = 0; i < fastCount; i++) enemies.push('FAST');
    for (let i = 0; i < armoredCount; i++) enemies.push('ARMORED');

    // Shuffle
    for (let i = enemies.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [enemies[i], enemies[j]] = [enemies[j], enemies[i]];
    }

    return enemies;
}
