/**
 * Gestionnaire de caméra première personne
 * Contrôle la caméra Three.js basée sur la position et rotation du joueur
 */

import * as THREE from 'three';
import { CAMERA_FOV, CAMERA_NEAR, CAMERA_FAR } from '../config.js';

export class Camera {
    /**
     * Crée une nouvelle caméra
     */
    constructor() {
        // Créer la caméra perspective
        this.camera = new THREE.PerspectiveCamera(
            CAMERA_FOV,
            window.innerWidth / window.innerHeight,
            CAMERA_NEAR,
            CAMERA_FAR
        );

        // Limites de pitch (rotation verticale)
        this.minPitch = -Math.PI / 2 + 0.1;
        this.maxPitch = Math.PI / 2 - 0.1;

        // Gérer le redimensionnement
        this.setupResizeHandler();
    }

    /**
     * Configure le gestionnaire de redimensionnement
     */
    setupResizeHandler() {
        window.addEventListener('resize', () => {
            this.onResize();
        });
    }

    /**
     * Gère le redimensionnement de la fenêtre
     */
    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
    }

    /**
     * Met à jour la position et rotation de la caméra basée sur le joueur
     * @param {Player} player - Le joueur
     */
    update(player) {
        // Positionner la caméra aux yeux du joueur
        const cameraPos = player.getCameraPosition();
        this.camera.position.copy(cameraPos);

        // Appliquer la rotation
        this.camera.rotation.copy(player.rotation);
    }

    /**
     * Applique une rotation à la caméra basée sur le mouvement de la souris
     * @param {Object} mouseDelta - {x, y} Mouvement de la souris
     * @param {Player} player - Le joueur
     */
    rotate(mouseDelta, player) {
        // Rotation horizontale (yaw)
        player.rotation.y -= mouseDelta.x;

        // Rotation verticale (pitch) avec limites
        player.rotation.x -= mouseDelta.y;
        player.rotation.x = Math.max(this.minPitch, Math.min(this.maxPitch, player.rotation.x));
    }

    /**
     * Obtient la caméra Three.js
     * @returns {THREE.PerspectiveCamera}
     */
    getCamera() {
        return this.camera;
    }

    /**
     * Obtient la direction de la caméra
     * @returns {THREE.Vector3}
     */
    getDirection() {
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(this.camera.quaternion);
        return direction.normalize();
    }

    /**
     * Fait un raycast depuis la caméra
     * @param {THREE.Raycaster} raycaster - Raycaster à utiliser
     * @param {Array} objects - Objets à tester
     * @returns {Array} Intersections
     */
    raycast(raycaster, objects) {
        raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
        return raycaster.intersectObjects(objects, true);
    }
}
