/**
 * Gestionnaire de physique pour le joueur
 * Gère la gravité, les collisions AABB et les mouvements
 */

import * as THREE from 'three';
import {
    GRAVITY,
    GROUND_FRICTION,
    AIR_FRICTION,
    MAX_FALL_SPEED,
    JUMP_FORCE,
    PLAYER_SPEED,
    PLAYER_SPRINT_SPEED,
    BLOCK_SIZE
} from '../config.js';
import { Block } from '../world/Block.js';

export class Physics {
    /**
     * Crée un nouveau gestionnaire de physique
     * @param {World} world - Référence au monde
     */
    constructor(world) {
        this.world = world;
    }

    /**
     * Applique la physique au joueur
     * @param {Player} player - Le joueur
     * @param {Object} input - Entrées de contrôle
     * @param {number} deltaTime - Temps écoulé
     */
    update(player, input, deltaTime) {
        // Appliquer la gravité
        this.applyGravity(player, deltaTime);

        // Appliquer le mouvement horizontal
        this.applyMovement(player, input, deltaTime);

        // Gérer le saut
        if (input.jump && player.isOnGround) {
            this.jump(player);
        }

        // Détecter les collisions et ajuster la position
        this.handleCollisions(player);

        // Appliquer la friction
        this.applyFriction(player);

        // Limiter la vitesse de chute
        player.velocity.y = Math.max(player.velocity.y, -MAX_FALL_SPEED);
    }

    /**
     * Applique la gravité au joueur
     * @param {Player} player
     * @param {number} deltaTime
     */
    applyGravity(player, deltaTime) {
        if (!player.isOnGround) {
            player.velocity.y -= GRAVITY * deltaTime;
        }
    }

    /**
     * Applique le mouvement horizontal basé sur les entrées
     * @param {Player} player
     * @param {Object} input
     * @param {number} deltaTime
     */
    applyMovement(player, input, deltaTime) {
        const movement = input.movement;
        if (!movement) return;

        // Vitesse de déplacement
        const speed = input.sprint ? PLAYER_SPRINT_SPEED : PLAYER_SPEED;

        // Calculer la direction de déplacement basée sur la rotation du joueur
        const forward = new THREE.Vector3(0, 0, -1);
        const right = new THREE.Vector3(1, 0, 0);

        forward.applyEuler(player.rotation);
        right.applyEuler(player.rotation);

        forward.y = 0;
        right.y = 0;
        forward.normalize();
        right.normalize();

        // Appliquer le mouvement
        const moveVector = new THREE.Vector3();
        moveVector.addScaledVector(forward, movement.z);
        moveVector.addScaledVector(right, movement.x);
        moveVector.multiplyScalar(speed * deltaTime);

        player.velocity.x = moveVector.x;
        player.velocity.z = moveVector.z;
    }

    /**
     * Fait sauter le joueur
     * @param {Player} player
     */
    jump(player) {
        player.velocity.y = JUMP_FORCE;
        player.isOnGround = false;
    }

    /**
     * Applique la friction au joueur
     * @param {Player} player
     */
    applyFriction(player) {
        const friction = player.isOnGround ? GROUND_FRICTION : AIR_FRICTION;
        player.velocity.x *= friction;
        player.velocity.z *= friction;
    }

    /**
     * Gère les collisions avec les blocs
     * @param {Player} player
     */
    handleCollisions(player) {
        // Tester les collisions dans chaque axe séparément
        const axes = ['x', 'y', 'z'];

        for (const axis of axes) {
            // Appliquer le mouvement sur cet axe
            player.position[axis] += player.velocity[axis] * 0.016; // approximation deltaTime

            // Vérifier les collisions
            const collided = this.checkCollisions(player, axis);

            if (collided) {
                // Annuler le mouvement
                player.position[axis] -= player.velocity[axis] * 0.016;
                player.velocity[axis] = 0;

                // Si collision sur Y par le bas, le joueur est au sol
                if (axis === 'y' && player.velocity.y <= 0) {
                    player.isOnGround = true;
                }
            }
        }

        // Vérifier si le joueur est toujours au sol
        if (player.isOnGround) {
            const testPos = player.position.clone();
            testPos.y -= 0.1;
            if (!this.isPositionSolid(testPos, player)) {
                player.isOnGround = false;
            }
        }
    }

    /**
     * Vérifie les collisions pour un axe donné
     * @param {Player} player
     * @param {string} axis - 'x', 'y' ou 'z'
     * @returns {boolean} True si collision détectée
     */
    checkCollisions(player, axis) {
        const bounds = player.getBoundingBox();
        const margin = 0.01;

        // Points à tester autour du joueur
        const pointsToTest = [
            new THREE.Vector3(bounds.min.x + margin, bounds.min.y + margin, bounds.min.z + margin),
            new THREE.Vector3(bounds.max.x - margin, bounds.min.y + margin, bounds.min.z + margin),
            new THREE.Vector3(bounds.min.x + margin, bounds.min.y + margin, bounds.max.z - margin),
            new THREE.Vector3(bounds.max.x - margin, bounds.min.y + margin, bounds.max.z - margin),
            new THREE.Vector3(bounds.min.x + margin, bounds.max.y - margin, bounds.min.z + margin),
            new THREE.Vector3(bounds.max.x - margin, bounds.max.y - margin, bounds.min.z + margin),
            new THREE.Vector3(bounds.min.x + margin, bounds.max.y - margin, bounds.max.z - margin),
            new THREE.Vector3(bounds.max.x - margin, bounds.max.y - margin, bounds.max.z - margin)
        ];

        // Vérifier si un des points est dans un bloc solide
        for (const point of pointsToTest) {
            const blockType = this.world.getBlock(point.x, point.y, point.z);
            const block = Block.fromType(blockType);

            if (block.isSolid()) {
                return true;
            }
        }

        return false;
    }

    /**
     * Vérifie si une position est dans un bloc solide
     * @param {THREE.Vector3} position
     * @param {Player} player
     * @returns {boolean}
     */
    isPositionSolid(position, player) {
        const bounds = player.getBoundingBox();
        bounds.min.copy(position).sub(new THREE.Vector3(player.width / 2, 0, player.width / 2));
        bounds.max.copy(position).add(new THREE.Vector3(player.width / 2, player.height, player.width / 2));

        const pointsToTest = [
            new THREE.Vector3(bounds.min.x, position.y, bounds.min.z),
            new THREE.Vector3(bounds.max.x, position.y, bounds.min.z),
            new THREE.Vector3(bounds.min.x, position.y, bounds.max.z),
            new THREE.Vector3(bounds.max.x, position.y, bounds.max.z)
        ];

        for (const point of pointsToTest) {
            const blockType = this.world.getBlock(point.x, point.y, point.z);
            const block = Block.fromType(blockType);

            if (block.isSolid()) {
                return true;
            }
        }

        return false;
    }
}
