/**
 * Classe représentant un bloc dans le monde
 * Contient les informations et propriétés d'un type de bloc
 */

import { BLOCK_TYPES, BLOCK_CONFIG } from '../config.js';

export class Block {
    /**
     * Crée une instance de Block
     * @param {number} type - Type du bloc (depuis BLOCK_TYPES)
     */
    constructor(type = BLOCK_TYPES.AIR) {
        this.type = type;
        this.config = BLOCK_CONFIG[type] || BLOCK_CONFIG[BLOCK_TYPES.AIR];
    }

    /**
     * Vérifie si le bloc est solide
     * @returns {boolean}
     */
    isSolid() {
        return this.config.solid;
    }

    /**
     * Vérifie si le bloc est transparent
     * @returns {boolean}
     */
    isTransparent() {
        return this.config.transparent;
    }

    /**
     * Obtient le nom du bloc
     * @returns {string}
     */
    getName() {
        return this.config.name;
    }

    /**
     * Obtient la couleur du bloc
     * @returns {number}
     */
    getColor() {
        return this.config.color;
    }

    /**
     * Vérifie si le bloc est de l'air
     * @returns {boolean}
     */
    isAir() {
        return this.type === BLOCK_TYPES.AIR;
    }

    /**
     * Crée un nouveau bloc depuis un type
     * @param {number} type - Type du bloc
     * @returns {Block}
     */
    static fromType(type) {
        return new Block(type);
    }

    /**
     * Obtient la configuration d'un type de bloc
     * @param {number} type - Type du bloc
     * @returns {Object}
     */
    static getConfig(type) {
        return BLOCK_CONFIG[type] || BLOCK_CONFIG[BLOCK_TYPES.AIR];
    }
}
