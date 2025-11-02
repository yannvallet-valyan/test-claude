/**
 * Classe représentant le joueur
 * Gère l'état, la position, l'inventaire et les actions du joueur
 */

import * as THREE from 'three';
import {
    PLAYER_HEIGHT,
    PLAYER_WIDTH,
    INVENTORY_SIZE,
    INVENTORY_BLOCKS,
    BLOCK_TYPES
} from '../config.js';

export class Player {
    /**
     * Crée une nouvelle instance du joueur
     * @param {THREE.Vector3} position - Position initiale
     */
    constructor(position = new THREE.Vector3(0, 40, 0)) {
        // Position et mouvement
        this.position = position.clone();
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.rotation = new THREE.Euler(0, 0, 0, 'YXZ');

        // Dimensions pour les collisions
        this.height = PLAYER_HEIGHT;
        this.width = PLAYER_WIDTH;

        // État
        this.isOnGround = false;
        this.health = 100;
        this.isAlive = true;

        // Inventaire
        this.inventory = [...INVENTORY_BLOCKS];
        this.selectedSlot = 0;

        // Caméra virtuelle (pour le rendu)
        this.cameraOffset = new THREE.Vector3(0, PLAYER_HEIGHT * 0.9, 0);
    }

    /**
     * Obtient la position de la caméra (yeux du joueur)
     * @returns {THREE.Vector3}
     */
    getCameraPosition() {
        return this.position.clone().add(this.cameraOffset);
    }

    /**
     * Obtient la direction du regard du joueur
     * @returns {THREE.Vector3}
     */
    getDirection() {
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyEuler(this.rotation);
        return direction.normalize();
    }

    /**
     * Sélectionne un slot de l'inventaire
     * @param {number} slot - Numéro du slot (0-5)
     */
    selectSlot(slot) {
        if (slot >= 0 && slot < INVENTORY_SIZE) {
            this.selectedSlot = slot;
        }
    }

    /**
     * Obtient le bloc actuellement sélectionné
     * @returns {number} Type de bloc
     */
    getSelectedBlock() {
        return this.inventory[this.selectedSlot] || BLOCK_TYPES.GRASS;
    }

    /**
     * Obtient la boîte de collision du joueur (AABB)
     * @returns {THREE.Box3}
     */
    getBoundingBox() {
        const halfWidth = this.width / 2;
        const min = new THREE.Vector3(
            this.position.x - halfWidth,
            this.position.y,
            this.position.z - halfWidth
        );
        const max = new THREE.Vector3(
            this.position.x + halfWidth,
            this.position.y + this.height,
            this.position.z + halfWidth
        );
        return new THREE.Box3(min, max);
    }

    /**
     * Applique des dégâts au joueur
     * @param {number} amount - Montant des dégâts
     */
    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        if (this.health <= 0) {
            this.isAlive = false;
        }
    }

    /**
     * Soigne le joueur
     * @param {number} amount - Montant de vie à restaurer
     */
    heal(amount) {
        this.health = Math.min(100, this.health + amount);
    }

    /**
     * Réinitialise le joueur
     * @param {THREE.Vector3} position - Nouvelle position
     */
    reset(position = new THREE.Vector3(0, 40, 0)) {
        this.position.copy(position);
        this.velocity.set(0, 0, 0);
        this.rotation.set(0, 0, 0);
        this.health = 100;
        this.isAlive = true;
        this.isOnGround = false;
    }

    /**
     * Met à jour l'état du joueur
     * @param {number} deltaTime - Temps écoulé depuis la dernière frame
     */
    update(deltaTime) {
        // Mise à jour basique - la physique est gérée par Physics.js
        // Cette méthode peut être étendue pour d'autres états (faim, effets, etc.)
    }
}
