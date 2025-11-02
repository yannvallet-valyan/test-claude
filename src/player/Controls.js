/**
 * Gestionnaire des contrôles du joueur
 * Gère les entrées clavier et souris
 */

import { KEYS, MOUSE_SENSITIVITY } from '../config.js';

export class Controls {
    /**
     * Crée un nouveau gestionnaire de contrôles
     * @param {HTMLElement} domElement - Élément DOM pour capturer les événements
     */
    constructor(domElement) {
        this.domElement = domElement;

        // État des touches
        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            jump: false,
            sprint: false
        };

        // Mouvement de la souris
        this.mouseDelta = { x: 0, y: 0 };

        // État du pointer lock
        this.isLocked = false;

        // Callbacks
        this.onMouseClick = null;
        this.onSlotSelect = null;

        // Initialiser les événements
        this.setupEventListeners();
    }

    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        // Clavier
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));

        // Souris
        this.domElement.addEventListener('click', () => this.requestPointerLock());
        document.addEventListener('pointerlockchange', () => this.onPointerLockChange());
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));

        // Clics souris
        document.addEventListener('mousedown', (e) => this.onMouseDown(e));
        document.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    /**
     * Gère les touches pressées
     * @param {KeyboardEvent} event
     */
    onKeyDown(event) {
        // Déplacement
        if (KEYS.FORWARD.includes(event.code)) this.keys.forward = true;
        if (KEYS.BACKWARD.includes(event.code)) this.keys.backward = true;
        if (KEYS.LEFT.includes(event.code)) this.keys.left = true;
        if (KEYS.RIGHT.includes(event.code)) this.keys.right = true;
        if (KEYS.JUMP.includes(event.code)) this.keys.jump = true;
        if (KEYS.SPRINT.includes(event.code)) this.keys.sprint = true;

        // Sélection de slot
        if (KEYS.SLOT_1.includes(event.code) && this.onSlotSelect) this.onSlotSelect(0);
        if (KEYS.SLOT_2.includes(event.code) && this.onSlotSelect) this.onSlotSelect(1);
        if (KEYS.SLOT_3.includes(event.code) && this.onSlotSelect) this.onSlotSelect(2);
        if (KEYS.SLOT_4.includes(event.code) && this.onSlotSelect) this.onSlotSelect(3);
        if (KEYS.SLOT_5.includes(event.code) && this.onSlotSelect) this.onSlotSelect(4);
        if (KEYS.SLOT_6.includes(event.code) && this.onSlotSelect) this.onSlotSelect(5);
    }

    /**
     * Gère les touches relâchées
     * @param {KeyboardEvent} event
     */
    onKeyUp(event) {
        if (KEYS.FORWARD.includes(event.code)) this.keys.forward = false;
        if (KEYS.BACKWARD.includes(event.code)) this.keys.backward = false;
        if (KEYS.LEFT.includes(event.code)) this.keys.left = false;
        if (KEYS.RIGHT.includes(event.code)) this.keys.right = false;
        if (KEYS.JUMP.includes(event.code)) this.keys.jump = false;
        if (KEYS.SPRINT.includes(event.code)) this.keys.sprint = false;
    }

    /**
     * Gère le mouvement de la souris
     * @param {MouseEvent} event
     */
    onMouseMove(event) {
        if (!this.isLocked) return;

        this.mouseDelta.x = event.movementX * MOUSE_SENSITIVITY;
        this.mouseDelta.y = event.movementY * MOUSE_SENSITIVITY;
    }

    /**
     * Gère les clics de souris
     * @param {MouseEvent} event
     */
    onMouseDown(event) {
        if (!this.isLocked) return;

        if (this.onMouseClick) {
            // button: 0 = gauche, 2 = droit
            this.onMouseClick(event.button);
        }
    }

    /**
     * Demande le verrouillage du pointeur
     */
    requestPointerLock() {
        this.domElement.requestPointerLock();
    }

    /**
     * Gère le changement d'état du pointer lock
     */
    onPointerLockChange() {
        this.isLocked = document.pointerLockElement === this.domElement;

        if (this.isLocked) {
            document.body.classList.add('pointer-locked');
        } else {
            document.body.classList.remove('pointer-locked');
        }
    }

    /**
     * Obtient le vecteur de mouvement basé sur les touches pressées
     * @returns {Object} {x, z} Mouvement relatif
     */
    getMovementVector() {
        const movement = { x: 0, z: 0 };

        if (this.keys.forward) movement.z -= 1;
        if (this.keys.backward) movement.z += 1;
        if (this.keys.left) movement.x -= 1;
        if (this.keys.right) movement.x += 1;

        // Normaliser le vecteur diagonal
        const length = Math.sqrt(movement.x * movement.x + movement.z * movement.z);
        if (length > 0) {
            movement.x /= length;
            movement.z /= length;
        }

        return movement;
    }

    /**
     * Obtient et réinitialise le delta de la souris
     * @returns {Object} {x, y} Mouvement de la souris
     */
    getMouseDelta() {
        const delta = { ...this.mouseDelta };
        this.mouseDelta.x = 0;
        this.mouseDelta.y = 0;
        return delta;
    }

    /**
     * Vérifie si le joueur veut sauter
     * @returns {boolean}
     */
    wantsToJump() {
        return this.keys.jump;
    }

    /**
     * Vérifie si le joueur veut sprinter
     * @returns {boolean}
     */
    wantsToSprint() {
        return this.keys.sprint;
    }

    /**
     * Nettoie les événements
     */
    dispose() {
        document.removeEventListener('keydown', this.onKeyDown);
        document.removeEventListener('keyup', this.onKeyUp);
        document.removeEventListener('mousemove', this.onMouseMove);
        document.removeEventListener('mousedown', this.onMouseDown);
        document.exitPointerLock();
    }
}
