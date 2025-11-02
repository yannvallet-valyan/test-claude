/**
 * Classe principale du jeu
 * Coordonne tous les systèmes (monde, joueur, rendu, UI)
 */

import * as THREE from 'three';
import { GameLoop } from './GameLoop.js';
import { World } from '../world/World.js';
import { Player } from '../player/Player.js';
import { Controls } from '../player/Controls.js';
import { Physics } from '../player/Physics.js';
import { Renderer } from '../rendering/Renderer.js';
import { Camera } from '../rendering/Camera.js';
import { Lighting } from '../rendering/Lighting.js';
import { HUD } from '../ui/HUD.js';
import { Crosshair } from '../ui/Crosshair.js';
import { Inventory } from '../ui/Inventory.js';
import { PLAYER_REACH, BLOCK_TYPES } from '../config.js';
import { Block } from '../world/Block.js';

export class Game {
    /**
     * Crée une nouvelle instance du jeu
     */
    constructor() {
        // État du jeu
        this.isInitialized = false;
        this.isPaused = false;

        // Container principal
        this.container = document.getElementById('game-container');

        // Initialiser les systèmes
        this.initializeSystems();

        // Raycaster pour la détection de blocs
        this.raycaster = new THREE.Raycaster();
        this.raycaster.far = PLAYER_REACH;
    }

    /**
     * Initialise tous les systèmes du jeu
     */
    initializeSystems() {
        // Rendu
        this.renderer = new Renderer(this.container);
        this.scene = this.renderer.getScene();

        // Caméra
        this.camera = new Camera();

        // Éclairage
        this.lighting = new Lighting(this.scene);

        // Monde
        this.world = new World(this.scene);

        // Joueur
        this.player = new Player(new THREE.Vector3(0, 40, 0));

        // Physique
        this.physics = new Physics(this.world);

        // Contrôles
        this.controls = new Controls(this.renderer.getCanvas());
        this.setupControlCallbacks();

        // UI
        this.hud = new HUD();
        this.crosshair = new Crosshair();
        this.inventory = new Inventory(this.player);

        // Boucle de jeu
        this.gameLoop = new GameLoop(
            (dt) => this.update(dt),
            (dt) => this.render(dt)
        );
    }

    /**
     * Configure les callbacks des contrôles
     */
    setupControlCallbacks() {
        // Clic souris (placer/détruire bloc)
        this.controls.onMouseClick = (button) => {
            if (button === 0) {
                // Clic gauche : détruire
                this.destroyBlock();
            } else if (button === 2) {
                // Clic droit : placer
                this.placeBlock();
            }
        };

        // Sélection de slot
        this.controls.onSlotSelect = (slot) => {
            this.player.selectSlot(slot);
            this.inventory.update();
            this.updateHUD();
        };
    }

    /**
     * Initialise le jeu
     */
    initialize() {
        if (this.isInitialized) return;

        // Générer le monde initial
        this.world.initialize();

        // Positionner le joueur
        this.findSpawnPosition();

        this.isInitialized = true;
    }

    /**
     * Trouve une position de spawn valide pour le joueur
     */
    findSpawnPosition() {
        // Trouver la hauteur du terrain au spawn
        let spawnY = 40;
        for (let y = 63; y >= 0; y--) {
            const blockType = this.world.getBlock(0, y, 0);
            if (blockType !== BLOCK_TYPES.AIR && blockType !== BLOCK_TYPES.WATER) {
                spawnY = y + 2;
                break;
            }
        }

        this.player.position.set(0, spawnY, 0);
    }

    /**
     * Démarre le jeu
     */
    start() {
        if (!this.isInitialized) {
            this.initialize();
        }

        this.gameLoop.start();
    }

    /**
     * Met en pause le jeu
     */
    pause() {
        this.isPaused = true;
        this.gameLoop.stop();
    }

    /**
     * Reprend le jeu
     */
    resume() {
        this.isPaused = false;
        this.gameLoop.start();
    }

    /**
     * Met à jour la logique du jeu
     * @param {number} deltaTime - Temps écoulé
     */
    update(deltaTime) {
        if (this.isPaused) return;

        // Mettre à jour les contrôles de la caméra
        const mouseDelta = this.controls.getMouseDelta();
        this.camera.rotate(mouseDelta, this.player);

        // Préparer les entrées pour la physique
        const input = {
            movement: this.controls.getMovementVector(),
            jump: this.controls.wantsToJump(),
            sprint: this.controls.wantsToSprint()
        };

        // Mettre à jour la physique
        this.physics.update(this.player, input, deltaTime);

        // Mettre à jour le joueur
        this.player.update(deltaTime);

        // Mettre à jour le monde (chunks autour du joueur)
        this.world.updatePlayerPosition(this.player.position.x, this.player.position.z);
        this.world.update();

        // Mettre à jour le HUD
        this.updateHUD();
    }

    /**
     * Effectue le rendu du jeu
     * @param {number} deltaTime - Temps écoulé
     */
    render(deltaTime) {
        // Mettre à jour la caméra
        this.camera.update(this.player);

        // Rendre la scène
        this.renderer.render(this.camera.getCamera());
    }

    /**
     * Met à jour le HUD
     */
    updateHUD() {
        const selectedBlock = Block.fromType(this.player.getSelectedBlock());

        this.hud.update({
            deltaTime: this.gameLoop.getDeltaTime(),
            position: this.player.position,
            selectedBlock: selectedBlock.getName()
        });
    }

    /**
     * Détruit le bloc visé
     */
    destroyBlock() {
        const target = this.raycastBlock();
        if (!target) return;

        const { position } = target;

        // Détruire le bloc (remplacer par AIR)
        this.world.setBlock(position.x, position.y, position.z, BLOCK_TYPES.AIR);

        // Animer le viseur
        this.crosshair.animate();
    }

    /**
     * Place un bloc à côté du bloc visé
     */
    placeBlock() {
        const target = this.raycastBlock();
        if (!target) return;

        const { position, normal } = target;

        // Calculer la position de placement (bloc adjacent)
        const placePos = {
            x: position.x + normal.x,
            y: position.y + normal.y,
            z: position.z + normal.z
        };

        // Vérifier que le joueur ne se trouve pas à cet endroit
        const playerBox = this.player.getBoundingBox();
        const blockBox = new THREE.Box3(
            new THREE.Vector3(placePos.x, placePos.y, placePos.z),
            new THREE.Vector3(placePos.x + 1, placePos.y + 1, placePos.z + 1)
        );

        if (playerBox.intersectsBox(blockBox)) {
            return; // Ne pas placer si ça bloque le joueur
        }

        // Placer le bloc sélectionné
        const blockType = this.player.getSelectedBlock();
        this.world.setBlock(placePos.x, placePos.y, placePos.z, blockType);

        // Animer le viseur
        this.crosshair.animate();
    }

    /**
     * Lance un rayon pour détecter le bloc visé
     * @returns {Object|null} {position, normal} ou null
     */
    raycastBlock() {
        // Position et direction du rayon
        const origin = this.player.getCameraPosition();
        const direction = this.player.getDirection();

        // Raycast manuel voxel
        const step = 0.1;
        const maxDistance = PLAYER_REACH;

        for (let d = 0; d < maxDistance; d += step) {
            const testPos = origin.clone().addScaledVector(direction, d);

            const blockX = Math.floor(testPos.x);
            const blockY = Math.floor(testPos.y);
            const blockZ = Math.floor(testPos.z);

            const blockType = this.world.getBlock(blockX, blockY, blockZ);

            if (blockType !== BLOCK_TYPES.AIR) {
                const block = Block.fromType(blockType);
                if (block.isSolid()) {
                    // Calculer la normale (face touchée)
                    const prevPos = origin.clone().addScaledVector(direction, d - step);
                    const normal = {
                        x: Math.round(testPos.x - prevPos.x),
                        y: Math.round(testPos.y - prevPos.y),
                        z: Math.round(testPos.z - prevPos.z)
                    };

                    return {
                        position: { x: blockX, y: blockY, z: blockZ },
                        normal: normal,
                        distance: d
                    };
                }
            }
        }

        return null;
    }

    /**
     * Nettoie toutes les ressources
     */
    dispose() {
        this.gameLoop.stop();
        this.world.dispose();
        this.renderer.dispose();
        this.controls.dispose();
        this.lighting.dispose();
    }
}
