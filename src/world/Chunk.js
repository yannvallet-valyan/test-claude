/**
 * Classe représentant un chunk (section du monde)
 * Gère le stockage et le rendu optimisé des blocs
 */

import * as THREE from 'three';
import { CHUNK_SIZE, WORLD_HEIGHT, BLOCK_SIZE, BLOCK_TYPES } from '../config.js';
import { Block } from './Block.js';

export class Chunk {
    /**
     * Crée un nouveau chunk
     * @param {number} x - Coordonnée X du chunk
     * @param {number} z - Coordonnée Z du chunk
     * @param {TerrainGenerator} generator - Générateur de terrain
     */
    constructor(x, z, generator) {
        this.x = x;
        this.z = z;
        this.generator = generator;

        // Stockage des blocs (tableau 3D aplati)
        this.blocks = null;

        // Mesh Three.js pour le rendu
        this.mesh = null;

        // État
        this.isGenerated = false;
        this.needsUpdate = false;
    }

    /**
     * Génère les données du chunk
     */
    generate() {
        if (this.isGenerated) return;

        this.blocks = this.generator.generateChunkData(this.x, this.z);
        this.isGenerated = true;
        this.needsUpdate = true;
    }

    /**
     * Obtient le type de bloc à une position locale
     * @param {number} x - Position X locale (0-15)
     * @param {number} y - Position Y (0-63)
     * @param {number} z - Position Z locale (0-15)
     * @returns {number} Type de bloc
     */
    getBlock(x, y, z) {
        if (x < 0 || x >= CHUNK_SIZE ||
            y < 0 || y >= WORLD_HEIGHT ||
            z < 0 || z >= CHUNK_SIZE) {
            return BLOCK_TYPES.AIR;
        }

        const index = x + z * CHUNK_SIZE + y * CHUNK_SIZE * CHUNK_SIZE;
        return this.blocks[index];
    }

    /**
     * Définit le type de bloc à une position locale
     * @param {number} x - Position X locale (0-15)
     * @param {number} y - Position Y (0-63)
     * @param {number} z - Position Z locale (0-15)
     * @param {number} type - Type de bloc
     */
    setBlock(x, y, z, type) {
        if (x < 0 || x >= CHUNK_SIZE ||
            y < 0 || y >= WORLD_HEIGHT ||
            z < 0 || z >= CHUNK_SIZE) {
            return;
        }

        const index = x + z * CHUNK_SIZE + y * CHUNK_SIZE * CHUNK_SIZE;
        this.blocks[index] = type;
        this.needsUpdate = true;
    }

    /**
     * Vérifie si une face de bloc doit être rendue
     * @param {number} x - Position X
     * @param {number} y - Position Y
     * @param {number} z - Position Z
     * @returns {boolean}
     */
    shouldRenderFace(x, y, z) {
        const blockType = this.getBlock(x, y, z);
        if (blockType === BLOCK_TYPES.AIR) return true;

        const config = Block.getConfig(blockType);
        return config.transparent;
    }

    /**
     * Génère le mesh Three.js pour le chunk
     * @returns {THREE.Mesh}
     */
    generateMesh() {
        if (!this.isGenerated) {
            this.generate();
        }

        // Supprimer l'ancien mesh si existant
        if (this.mesh) {
            this.mesh.geometry.dispose();
            this.mesh.material.dispose();
        }

        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const colors = [];
        const indices = [];
        let vertexIndex = 0;

        // Parcourir tous les blocs du chunk
        for (let y = 0; y < WORLD_HEIGHT; y++) {
            for (let z = 0; z < CHUNK_SIZE; z++) {
                for (let x = 0; x < CHUNK_SIZE; x++) {
                    const blockType = this.getBlock(x, y, z);
                    if (blockType === BLOCK_TYPES.AIR) continue;

                    const block = Block.fromType(blockType);
                    const color = new THREE.Color(block.getColor());

                    // Position du bloc dans le monde
                    const bx = x * BLOCK_SIZE;
                    const by = y * BLOCK_SIZE;
                    const bz = z * BLOCK_SIZE;

                    // Vérifier chaque face
                    const faces = [
                        { dir: [0, 1, 0], check: [x, y + 1, z] },  // Top
                        { dir: [0, -1, 0], check: [x, y - 1, z] }, // Bottom
                        { dir: [1, 0, 0], check: [x + 1, y, z] },  // Right
                        { dir: [-1, 0, 0], check: [x - 1, y, z] }, // Left
                        { dir: [0, 0, 1], check: [x, y, z + 1] },  // Front
                        { dir: [0, 0, -1], check: [x, y, z - 1] }  // Back
                    ];

                    for (const face of faces) {
                        if (this.shouldRenderFace(...face.check)) {
                            const faceVertices = this.getFaceVertices(bx, by, bz, face.dir);

                            // Ajouter les vertices
                            for (const vertex of faceVertices) {
                                vertices.push(...vertex);
                                colors.push(color.r, color.g, color.b);
                            }

                            // Ajouter les indices pour 2 triangles (face)
                            indices.push(
                                vertexIndex, vertexIndex + 1, vertexIndex + 2,
                                vertexIndex, vertexIndex + 2, vertexIndex + 3
                            );
                            vertexIndex += 4;
                        }
                    }
                }
            }
        }

        // Créer le buffer geometry
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();

        // Matériau
        const material = new THREE.MeshLambertMaterial({
            vertexColors: true,
            side: THREE.FrontSide
        });

        // Créer le mesh
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(
            this.x * CHUNK_SIZE * BLOCK_SIZE,
            0,
            this.z * CHUNK_SIZE * BLOCK_SIZE
        );

        this.needsUpdate = false;
        return this.mesh;
    }

    /**
     * Obtient les vertices d'une face de cube
     * @param {number} x - Position X
     * @param {number} y - Position Y
     * @param {number} z - Position Z
     * @param {Array} dir - Direction de la face [dx, dy, dz]
     * @returns {Array} Tableau de vertices
     */
    getFaceVertices(x, y, z, dir) {
        const [dx, dy, dz] = dir;
        const s = BLOCK_SIZE;

        if (dy === 1) { // Top
            return [
                [x, y + s, z], [x + s, y + s, z], [x + s, y + s, z + s], [x, y + s, z + s]
            ];
        } else if (dy === -1) { // Bottom
            return [
                [x, y, z], [x, y, z + s], [x + s, y, z + s], [x + s, y, z]
            ];
        } else if (dx === 1) { // Right
            return [
                [x + s, y, z], [x + s, y, z + s], [x + s, y + s, z + s], [x + s, y + s, z]
            ];
        } else if (dx === -1) { // Left
            return [
                [x, y, z], [x, y + s, z], [x, y + s, z + s], [x, y, z + s]
            ];
        } else if (dz === 1) { // Front
            return [
                [x, y, z + s], [x, y + s, z + s], [x + s, y + s, z + s], [x + s, y, z + s]
            ];
        } else { // Back
            return [
                [x, y, z], [x + s, y, z], [x + s, y + s, z], [x, y + s, z]
            ];
        }
    }

    /**
     * Met à jour le mesh si nécessaire
     */
    update() {
        if (this.needsUpdate) {
            return this.generateMesh();
        }
        return this.mesh;
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        if (this.mesh) {
            this.mesh.geometry.dispose();
            this.mesh.material.dispose();
        }
    }
}
