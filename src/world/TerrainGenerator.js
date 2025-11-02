/**
 * Générateur de terrain procédural
 * Utilise un algorithme de bruit simplifié pour créer un terrain varié
 */

import { BLOCK_TYPES } from '../config.js';
import {
    TERRAIN_SCALE,
    TERRAIN_AMPLITUDE,
    TERRAIN_BASE_HEIGHT,
    WATER_LEVEL,
    TREE_FREQUENCY,
    TREE_MIN_HEIGHT,
    TREE_MAX_HEIGHT,
    CHUNK_SIZE,
    WORLD_HEIGHT
} from '../config.js';

export class TerrainGenerator {
    constructor(seed = 12345) {
        this.seed = seed;
    }

    /**
     * Générateur de bruit pseudo-aléatoire (simplifié)
     * @param {number} x - Coordonnée X
     * @param {number} z - Coordonnée Z
     * @returns {number} Valeur entre 0 et 1
     */
    noise(x, z) {
        // Simple hash function pour générer du bruit pseudo-aléatoire
        const n = Math.sin(x * 12.9898 + z * 78.233 + this.seed) * 43758.5453123;
        return n - Math.floor(n);
    }

    /**
     * Bruit de Perlin simplifié (interpolation bilinéaire)
     * @param {number} x - Coordonnée X
     * @param {number} z - Coordonnée Z
     * @returns {number} Valeur entre 0 et 1
     */
    perlinNoise(x, z) {
        const xi = Math.floor(x);
        const zi = Math.floor(z);
        const xf = x - xi;
        const zf = z - zi;

        // Valeurs aux coins
        const n00 = this.noise(xi, zi);
        const n10 = this.noise(xi + 1, zi);
        const n01 = this.noise(xi, zi + 1);
        const n11 = this.noise(xi + 1, zi + 1);

        // Interpolation smooth
        const sx = xf * xf * (3 - 2 * xf);
        const sz = zf * zf * (3 - 2 * zf);

        // Interpolation bilinéaire
        const nx0 = n00 * (1 - sx) + n10 * sx;
        const nx1 = n01 * (1 - sx) + n11 * sx;

        return nx0 * (1 - sz) + nx1 * sz;
    }

    /**
     * Génère la hauteur du terrain à une position donnée
     * @param {number} worldX - Coordonnée X dans le monde
     * @param {number} worldZ - Coordonnée Z dans le monde
     * @returns {number} Hauteur du terrain
     */
    getHeight(worldX, worldZ) {
        // Plusieurs octaves de bruit pour plus de détails
        let height = 0;
        let amplitude = TERRAIN_AMPLITUDE;
        let frequency = TERRAIN_SCALE;

        // 3 octaves de bruit
        for (let i = 0; i < 3; i++) {
            height += this.perlinNoise(worldX * frequency, worldZ * frequency) * amplitude;
            amplitude *= 0.5;
            frequency *= 2;
        }

        return Math.floor(TERRAIN_BASE_HEIGHT + height);
    }

    /**
     * Détermine si un arbre doit être généré à cette position
     * @param {number} worldX - Coordonnée X dans le monde
     * @param {number} worldZ - Coordonnée Z dans le monde
     * @returns {boolean}
     */
    shouldGenerateTree(worldX, worldZ) {
        const treeNoise = this.noise(worldX * 0.1, worldZ * 0.1);
        return treeNoise > (1 - TREE_FREQUENCY);
    }

    /**
     * Génère un bloc à une position donnée
     * @param {number} worldX - Coordonnée X dans le monde
     * @param {number} worldY - Coordonnée Y dans le monde
     * @param {number} worldZ - Coordonnée Z dans le monde
     * @returns {number} Type de bloc
     */
    generateBlock(worldX, worldY, worldZ) {
        const height = this.getHeight(worldX, worldZ);

        // Au-dessus du terrain
        if (worldY > height) {
            // Niveau d'eau
            if (worldY <= WATER_LEVEL) {
                return BLOCK_TYPES.WATER;
            }
            return BLOCK_TYPES.AIR;
        }

        // Surface
        if (worldY === height) {
            // Herbe au-dessus du niveau de l'eau
            if (worldY > WATER_LEVEL) {
                return BLOCK_TYPES.GRASS;
            }
            // Sable sous l'eau
            return BLOCK_TYPES.DIRT;
        }

        // Sous-sol (3 blocs sous la surface)
        if (worldY > height - 3) {
            return BLOCK_TYPES.DIRT;
        }

        // Roche
        return BLOCK_TYPES.STONE;
    }

    /**
     * Génère les données d'un chunk complet
     * @param {number} chunkX - Coordonnée X du chunk
     * @param {number} chunkZ - Coordonnée Z du chunk
     * @returns {Uint8Array} Tableau 3D de types de blocs
     */
    generateChunkData(chunkX, chunkZ) {
        const data = new Uint8Array(CHUNK_SIZE * WORLD_HEIGHT * CHUNK_SIZE);

        for (let x = 0; x < CHUNK_SIZE; x++) {
            for (let z = 0; z < CHUNK_SIZE; z++) {
                const worldX = chunkX * CHUNK_SIZE + x;
                const worldZ = chunkZ * CHUNK_SIZE + z;

                for (let y = 0; y < WORLD_HEIGHT; y++) {
                    const index = x + z * CHUNK_SIZE + y * CHUNK_SIZE * CHUNK_SIZE;
                    data[index] = this.generateBlock(worldX, y, worldZ);
                }

                // Génération d'arbres
                const height = this.getHeight(worldX, worldZ);
                if (height > WATER_LEVEL && this.shouldGenerateTree(worldX, worldZ)) {
                    this.generateTree(data, x, height + 1, z);
                }
            }
        }

        return data;
    }

    /**
     * Génère un arbre simple dans le chunk
     * @param {Uint8Array} data - Données du chunk
     * @param {number} x - Position X locale dans le chunk
     * @param {number} y - Position Y de départ
     * @param {number} z - Position Z locale dans le chunk
     */
    generateTree(data, x, y, z) {
        const treeHeight = Math.floor(Math.random() * (TREE_MAX_HEIGHT - TREE_MIN_HEIGHT)) + TREE_MIN_HEIGHT;

        // Tronc
        for (let i = 0; i < treeHeight; i++) {
            const yPos = y + i;
            if (yPos < WORLD_HEIGHT && x >= 0 && x < CHUNK_SIZE && z >= 0 && z < CHUNK_SIZE) {
                const index = x + z * CHUNK_SIZE + yPos * CHUNK_SIZE * CHUNK_SIZE;
                data[index] = BLOCK_TYPES.WOOD;
            }
        }

        // Feuilles (simple couronne)
        const leafY = y + treeHeight;
        for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
                for (let dy = -1; dy <= 1; dy++) {
                    const lx = x + dx;
                    const ly = leafY + dy;
                    const lz = z + dz;

                    // Vérifier les limites
                    if (ly < WORLD_HEIGHT && ly >= 0 &&
                        lx >= 0 && lx < CHUNK_SIZE &&
                        lz >= 0 && lz < CHUNK_SIZE) {

                        // Forme arrondie
                        if (Math.abs(dx) + Math.abs(dz) <= 3) {
                            const index = lx + lz * CHUNK_SIZE + ly * CHUNK_SIZE * CHUNK_SIZE;
                            if (data[index] === BLOCK_TYPES.AIR) {
                                data[index] = BLOCK_TYPES.LEAVES;
                            }
                        }
                    }
                }
            }
        }
    }
}
