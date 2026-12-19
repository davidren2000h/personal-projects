// ============================================================
// Game Constants & Configuration
// ============================================================

// Map dimensions (in tiles)
export const MAP_COLS = 13;
export const MAP_ROWS = 13;

// Each tile is made up of sub-cells for finer collision (2×2 sub-cells per tile)
export const TILE_SIZE = 48;          // pixels per tile
export const HALF_TILE = TILE_SIZE / 2;

// Canvas size
export const CANVAS_WIDTH = MAP_COLS * TILE_SIZE;   // 624
export const CANVAS_HEIGHT = MAP_ROWS * TILE_SIZE;  // 624
export const HUD_WIDTH = 160;  // sidebar for HUD
export const TOTAL_WIDTH = CANVAS_WIDTH + HUD_WIDTH;
export const TOTAL_HEIGHT = CANVAS_HEIGHT;

// Directions
export const DIR = {
    UP: 0,
    RIGHT: 1,
    DOWN: 2,
    LEFT: 3
};

export const DIR_DX = [0, 1, 0, -1];
export const DIR_DY = [-1, 0, 1, 0];

// Tile types
export const TILE = {
    EMPTY: 0,
    BRICK: 1,
    STEEL: 2,
    GRASS: 3,
    WATER: 4,
    BASE: 5,
    BASE_DESTROYED: 6
};

// Tank sizes (tanks occupy 2×2 sub-tiles = 1 full tile)
export const TANK_SIZE = TILE_SIZE;  // 48px

// Player config
export const PLAYER_SPEED = 2;        // pixels per frame
export const PLAYER_BULLET_SPEED = 5;
export const PLAYER_LIVES = 3;
export const PLAYER_MAX_BULLETS = 1;

// Player spawn positions (tile coords)
export const P1_SPAWN = { col: 4, row: 12 };
export const P2_SPAWN = { col: 8, row: 12 };

// Enemy config
export const ENEMY_TYPES = {
    BASIC: {
        id: 'basic',
        speed: 1,
        bulletSpeed: 3,
        hp: 1,
        score: 100,
        color: '#AAA',
        shootInterval: 90  // frames between shots
    },
    FAST: {
        id: 'fast',
        speed: 2.5,
        bulletSpeed: 4,
        hp: 1,
        score: 200,
        color: '#FF6',
        shootInterval: 60
    },
    ARMORED: {
        id: 'armored',
        speed: 1,
        bulletSpeed: 3,
        hp: 3,
        score: 300,
        color: '#0F0',
        shootInterval: 75
    }
};

// Enemy spawning
export const ENEMY_SPAWN_POINTS = [
    { col: 0, row: 0 },
    { col: 6, row: 0 },
    { col: 12, row: 0 }
];
export const MAX_ACTIVE_ENEMIES = 4;
export const ENEMY_SPAWN_DELAY = 120; // frames between spawns

// Power-up config
export const POWERUP_TYPES = {
    STAR: 'star',
    SHIELD: 'shield',
    BOMB: 'bomb',
    BASE_SHIELD: 'base_shield',
    EXTRA_LIFE: 'extra_life'
};
export const POWERUP_DURATION = 600;        // frames until power-up disappears
export const SHIELD_DURATION = 300;         // frames of invulnerability
export const BASE_SHIELD_DURATION = 600;    // frames of steel base protection
export const POWERUP_DROP_CHANCE = 0.25;    // 25% chance to drop

// Level config
export const ENEMIES_PER_LEVEL_BASE = 20;

// Explosion
export const EXPLOSION_DURATION = 20; // frames

// Colors
export const COLORS = {
    BG: '#000000',
    BRICK: '#8B4513',
    BRICK_LIGHT: '#A0522D',
    STEEL: '#808080',
    STEEL_LIGHT: '#A9A9A9',
    GRASS: '#228B22',
    WATER: '#1E90FF',
    WATER_DARK: '#0066CC',
    BASE: '#FFF',
    BASE_EAGLE: '#FFD700',
    PLAYER1: '#FFD700',
    PLAYER2: '#00FF00',
    BULLET: '#FFF',
    HUD_BG: '#111',
    HUD_TEXT: '#FFF',
    POWERUP_BG: '#FF0000'
};
