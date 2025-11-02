/**
 * Configuration globale et constantes du jeu
 * Centralise tous les paramètres pour faciliter les ajustements
 */

// ========== MONDE ET CHUNKS ==========

/** Taille d'un chunk (en blocs) */
export const CHUNK_SIZE = 16;

/** Hauteur maximale du monde (en blocs) */
export const WORLD_HEIGHT = 64;

/** Distance de rendu (en chunks) */
export const RENDER_DISTANCE = 4;

/** Taille d'un bloc en unités Three.js */
export const BLOCK_SIZE = 1;

// ========== TYPES DE BLOCS ==========

export const BLOCK_TYPES = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    WOOD: 4,
    LEAVES: 5,
    WATER: 6
};

/** Configuration des propriétés des blocs */
export const BLOCK_CONFIG = {
    [BLOCK_TYPES.AIR]: {
        name: 'Air',
        solid: false,
        transparent: true,
        color: 0x000000
    },
    [BLOCK_TYPES.GRASS]: {
        name: 'Herbe',
        solid: true,
        transparent: false,
        color: 0x7CFC00
    },
    [BLOCK_TYPES.DIRT]: {
        name: 'Terre',
        solid: true,
        transparent: false,
        color: 0x8B4513
    },
    [BLOCK_TYPES.STONE]: {
        name: 'Pierre',
        solid: true,
        transparent: false,
        color: 0x808080
    },
    [BLOCK_TYPES.WOOD]: {
        name: 'Bois',
        solid: true,
        transparent: false,
        color: 0xD2691E
    },
    [BLOCK_TYPES.LEAVES]: {
        name: 'Feuilles',
        solid: true,
        transparent: false,
        color: 0x228B22
    },
    [BLOCK_TYPES.WATER]: {
        name: 'Eau',
        solid: false,
        transparent: true,
        color: 0x1E90FF
    }
};

// ========== JOUEUR ==========

/** Vitesse de déplacement du joueur */
export const PLAYER_SPEED = 5.0;

/** Vitesse de sprint */
export const PLAYER_SPRINT_SPEED = 8.0;

/** Hauteur du joueur (pour les collisions) */
export const PLAYER_HEIGHT = 1.8;

/** Largeur du joueur (pour les collisions) */
export const PLAYER_WIDTH = 0.6;

/** Force de saut */
export const JUMP_FORCE = 8.0;

/** Portée du joueur pour placer/détruire des blocs */
export const PLAYER_REACH = 5;

// ========== PHYSIQUE ==========

/** Gravité (unités/s²) */
export const GRAVITY = 20.0;

/** Friction au sol */
export const GROUND_FRICTION = 0.9;

/** Friction dans l'air */
export const AIR_FRICTION = 0.98;

/** Vitesse maximale de chute */
export const MAX_FALL_SPEED = 50.0;

// ========== CONTRÔLES ==========

/** Sensibilité de la souris */
export const MOUSE_SENSITIVITY = 0.002;

/** Touches du clavier */
export const KEYS = {
    FORWARD: ['KeyW', 'KeyZ', 'ArrowUp'],
    BACKWARD: ['KeyS', 'ArrowDown'],
    LEFT: ['KeyA', 'KeyQ', 'ArrowLeft'],
    RIGHT: ['KeyD', 'ArrowRight'],
    JUMP: ['Space'],
    SPRINT: ['ShiftLeft', 'ShiftRight'],
    // Sélection de blocs dans l'inventaire
    SLOT_1: ['Digit1'],
    SLOT_2: ['Digit2'],
    SLOT_3: ['Digit3'],
    SLOT_4: ['Digit4'],
    SLOT_5: ['Digit5'],
    SLOT_6: ['Digit6']
};

// ========== RENDU ==========

/** FOV de la caméra (en degrés) */
export const CAMERA_FOV = 75;

/** Distance de rendu proche */
export const CAMERA_NEAR = 0.1;

/** Distance de rendu lointaine */
export const CAMERA_FAR = 1000;

/** Couleur de fond (ciel) */
export const SKY_COLOR = 0x87CEEB;

/** Couleur du brouillard */
export const FOG_COLOR = 0x87CEEB;

/** Distance du brouillard */
export const FOG_NEAR = 50;
export const FOG_FAR = 150;

// ========== GÉNÉRATION DE TERRAIN ==========

/** Échelle du bruit de Perlin pour la génération de terrain */
export const TERRAIN_SCALE = 0.05;

/** Amplitude de la génération de terrain */
export const TERRAIN_AMPLITUDE = 20;

/** Hauteur de base du terrain */
export const TERRAIN_BASE_HEIGHT = 32;

/** Hauteur de l'eau */
export const WATER_LEVEL = 30;

/** Paramètres pour la génération d'arbres */
export const TREE_FREQUENCY = 0.02; // Probabilité de génération d'arbre
export const TREE_MIN_HEIGHT = 4;
export const TREE_MAX_HEIGHT = 6;

// ========== PERFORMANCE ==========

/** FPS cible */
export const TARGET_FPS = 60;

/** Activer/désactiver les informations de debug */
export const DEBUG_MODE = true;

/** Nombre maximum de chunks à générer par frame */
export const MAX_CHUNKS_PER_FRAME = 2;

// ========== UI ==========

/** Nombre de slots dans l'inventaire */
export const INVENTORY_SIZE = 6;

/** Blocs disponibles dans l'inventaire */
export const INVENTORY_BLOCKS = [
    BLOCK_TYPES.GRASS,
    BLOCK_TYPES.DIRT,
    BLOCK_TYPES.STONE,
    BLOCK_TYPES.WOOD,
    BLOCK_TYPES.LEAVES,
    BLOCK_TYPES.WATER
];
