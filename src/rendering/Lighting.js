/**
 * Gestionnaire d'éclairage de la scène
 * Configure les lumières ambiantes et directionnelles
 */

import * as THREE from 'three';

export class Lighting {
    /**
     * Crée et configure l'éclairage
     * @param {THREE.Scene} scene - Scène Three.js
     */
    constructor(scene) {
        this.scene = scene;
        this.lights = [];

        this.setupLights();
    }

    /**
     * Configure les lumières de la scène
     */
    setupLights() {
        // Lumière ambiante (éclairage global doux)
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        this.lights.push(ambientLight);

        // Lumière directionnelle (soleil)
        const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
        sunLight.position.set(50, 100, 50);
        sunLight.castShadow = true;

        // Configuration des ombres
        sunLight.shadow.camera.left = -50;
        sunLight.shadow.camera.right = 50;
        sunLight.shadow.camera.top = 50;
        sunLight.shadow.camera.bottom = -50;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 500;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;

        this.scene.add(sunLight);
        this.lights.push(sunLight);

        // Lumière d'appoint (ciel)
        const skyLight = new THREE.HemisphereLight(0x87CEEB, 0x8B4513, 0.3);
        this.scene.add(skyLight);
        this.lights.push(skyLight);
    }

    /**
     * Met à jour l'éclairage (pour cycle jour/nuit, etc.)
     * @param {number} time - Temps de la journée (0-1)
     */
    update(time) {
        // Peut être étendu pour un cycle jour/nuit dynamique
        // Par exemple, ajuster l'intensité et la couleur des lumières
    }

    /**
     * Définit l'intensité de la lumière ambiante
     * @param {number} intensity - Intensité (0-1)
     */
    setAmbientIntensity(intensity) {
        if (this.lights[0]) {
            this.lights[0].intensity = intensity;
        }
    }

    /**
     * Définit l'intensité du soleil
     * @param {number} intensity - Intensité (0-1)
     */
    setSunIntensity(intensity) {
        if (this.lights[1]) {
            this.lights[1].intensity = intensity;
        }
    }

    /**
     * Obtient toutes les lumières
     * @returns {Array<THREE.Light>}
     */
    getLights() {
        return this.lights;
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        for (const light of this.lights) {
            this.scene.remove(light);
            if (light.dispose) {
                light.dispose();
            }
        }
        this.lights = [];
    }
}
