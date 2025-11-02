/**
 * Gestionnaire de rendu Three.js
 * Configure et gère le renderer WebGL
 */

import * as THREE from 'three';
import { SKY_COLOR, FOG_COLOR, FOG_NEAR, FOG_FAR } from '../config.js';

export class Renderer {
    /**
     * Crée un nouveau renderer
     * @param {HTMLElement} container - Container DOM pour le canvas
     */
    constructor(container) {
        this.container = container;

        // Créer le renderer WebGL
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance'
        });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Ajouter le canvas au container
        this.container.appendChild(this.renderer.domElement);

        // Créer la scène
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(SKY_COLOR);

        // Ajouter le brouillard
        this.scene.fog = new THREE.Fog(FOG_COLOR, FOG_NEAR, FOG_FAR);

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
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // La caméra sera mise à jour par le gestionnaire de caméra
    }

    /**
     * Obtient la scène Three.js
     * @returns {THREE.Scene}
     */
    getScene() {
        return this.scene;
    }

    /**
     * Obtient le renderer Three.js
     * @returns {THREE.WebGLRenderer}
     */
    getRenderer() {
        return this.renderer;
    }

    /**
     * Obtient le canvas DOM
     * @returns {HTMLCanvasElement}
     */
    getCanvas() {
        return this.renderer.domElement;
    }

    /**
     * Rend la scène
     * @param {THREE.Camera} camera - Caméra à utiliser
     */
    render(camera) {
        this.renderer.render(this.scene, camera);
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        this.renderer.dispose();
        if (this.renderer.domElement.parentNode) {
            this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
        }
    }
}
