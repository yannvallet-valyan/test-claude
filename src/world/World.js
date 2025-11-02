/**
 * Classe principale de gestion du monde
 * Gère les chunks, la génération de terrain et les modifications de blocs
 */

import { CHUNK_SIZE, RENDER_DISTANCE, BLOCK_SIZE, WORLD_HEIGHT } from '../config.js';
import { Chunk } from './Chunk.js';
import { TerrainGenerator } from './TerrainGenerator.js';

export class World {
    /**
     * Crée un nouveau monde
     * @param {THREE.Scene} scene - Scène Three.js
     */
    constructor(scene) {
        this.scene = scene;
        this.generator = new TerrainGenerator();

        // Map des chunks (clé: "x,z")
        this.chunks = new Map();

        // Position du joueur pour le chargement des chunks
        this.playerChunkX = 0;
        this.playerChunkZ = 0;
    }

    /**
     * Obtient la clé d'un chunk
     * @param {number} x - Coordonnée X du chunk
     * @param {number} z - Coordonnée Z du chunk
     * @returns {string}
     */
    getChunkKey(x, z) {
        return `${x},${z}`;
    }

    /**
     * Obtient un chunk aux coordonnées données
     * @param {number} x - Coordonnée X du chunk
     * @param {number} z - Coordonnée Z du chunk
     * @returns {Chunk|null}
     */
    getChunk(x, z) {
        return this.chunks.get(this.getChunkKey(x, z)) || null;
    }

    /**
     * Crée ou récupère un chunk
     * @param {number} x - Coordonnée X du chunk
     * @param {number} z - Coordonnée Z du chunk
     * @returns {Chunk}
     */
    getOrCreateChunk(x, z) {
        const key = this.getChunkKey(x, z);
        let chunk = this.chunks.get(key);

        if (!chunk) {
            chunk = new Chunk(x, z, this.generator);
            this.chunks.set(key, chunk);
        }

        return chunk;
    }

    /**
     * Convertit une position mondiale en coordonnées de chunk
     * @param {number} worldX - Position X mondiale
     * @param {number} worldZ - Position Z mondiale
     * @returns {Object} {chunkX, chunkZ, localX, localZ}
     */
    worldToChunk(worldX, worldZ) {
        const chunkX = Math.floor(worldX / (CHUNK_SIZE * BLOCK_SIZE));
        const chunkZ = Math.floor(worldZ / (CHUNK_SIZE * BLOCK_SIZE));
        const localX = Math.floor((worldX % (CHUNK_SIZE * BLOCK_SIZE)) / BLOCK_SIZE);
        const localZ = Math.floor((worldZ % (CHUNK_SIZE * BLOCK_SIZE)) / BLOCK_SIZE);

        return {
            chunkX,
            chunkZ,
            localX: localX < 0 ? localX + CHUNK_SIZE : localX,
            localZ: localZ < 0 ? localZ + CHUNK_SIZE : localZ
        };
    }

    /**
     * Obtient le type de bloc à une position mondiale
     * @param {number} worldX - Position X mondiale
     * @param {number} worldY - Position Y mondiale
     * @param {number} worldZ - Position Z mondiale
     * @returns {number} Type de bloc
     */
    getBlock(worldX, worldY, worldZ) {
        const { chunkX, chunkZ, localX, localZ } = this.worldToChunk(worldX, worldZ);
        const chunk = this.getChunk(chunkX, chunkZ);

        if (!chunk || !chunk.isGenerated) {
            return 0; // AIR par défaut
        }

        const localY = Math.floor(worldY / BLOCK_SIZE);
        return chunk.getBlock(localX, localY, localZ);
    }

    /**
     * Définit le type de bloc à une position mondiale
     * @param {number} worldX - Position X mondiale
     * @param {number} worldY - Position Y mondiale
     * @param {number} worldZ - Position Z mondiale
     * @param {number} type - Type de bloc
     */
    setBlock(worldX, worldY, worldZ, type) {
        const { chunkX, chunkZ, localX, localZ } = this.worldToChunk(worldX, worldZ);
        const chunk = this.getOrCreateChunk(chunkX, chunkZ);

        if (!chunk.isGenerated) {
            chunk.generate();
        }

        const localY = Math.floor(worldY / BLOCK_SIZE);
        chunk.setBlock(localX, localY, localZ, type);
    }

    /**
     * Met à jour la position du joueur et charge les chunks nécessaires
     * @param {number} x - Position X du joueur
     * @param {number} z - Position Z du joueur
     */
    updatePlayerPosition(x, z) {
        const chunkX = Math.floor(x / (CHUNK_SIZE * BLOCK_SIZE));
        const chunkZ = Math.floor(z / (CHUNK_SIZE * BLOCK_SIZE));

        // Si le joueur a changé de chunk
        if (chunkX !== this.playerChunkX || chunkZ !== this.playerChunkZ) {
            this.playerChunkX = chunkX;
            this.playerChunkZ = chunkZ;
            this.loadChunksAroundPlayer();
        }
    }

    /**
     * Charge les chunks autour du joueur
     */
    loadChunksAroundPlayer() {
        const chunksToKeep = new Set();

        // Charger les chunks dans la distance de rendu
        for (let x = -RENDER_DISTANCE; x <= RENDER_DISTANCE; x++) {
            for (let z = -RENDER_DISTANCE; z <= RENDER_DISTANCE; z++) {
                const chunkX = this.playerChunkX + x;
                const chunkZ = this.playerChunkZ + z;
                const key = this.getChunkKey(chunkX, chunkZ);

                chunksToKeep.add(key);

                const chunk = this.getOrCreateChunk(chunkX, chunkZ);

                if (!chunk.isGenerated) {
                    chunk.generate();
                }

                if (!chunk.mesh) {
                    const mesh = chunk.generateMesh();
                    this.scene.add(mesh);
                } else if (chunk.needsUpdate) {
                    this.scene.remove(chunk.mesh);
                    const mesh = chunk.update();
                    this.scene.add(mesh);
                }
            }
        }

        // Supprimer les chunks trop éloignés
        for (const [key, chunk] of this.chunks.entries()) {
            if (!chunksToKeep.has(key)) {
                if (chunk.mesh) {
                    this.scene.remove(chunk.mesh);
                }
                chunk.dispose();
                this.chunks.delete(key);
            }
        }
    }

    /**
     * Met à jour tous les chunks qui nécessitent une mise à jour
     */
    update() {
        for (const chunk of this.chunks.values()) {
            if (chunk.needsUpdate && chunk.mesh) {
                this.scene.remove(chunk.mesh);
                const mesh = chunk.update();
                this.scene.add(mesh);
            }
        }
    }

    /**
     * Initialise le monde
     */
    initialize() {
        this.loadChunksAroundPlayer();
    }

    /**
     * Nettoie toutes les ressources
     */
    dispose() {
        for (const chunk of this.chunks.values()) {
            if (chunk.mesh) {
                this.scene.remove(chunk.mesh);
            }
            chunk.dispose();
        }
        this.chunks.clear();
    }
}
