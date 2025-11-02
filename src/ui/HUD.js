/**
 * Gestionnaire du HUD (Heads-Up Display)
 * Affiche les informations de jeu à l'écran
 */

import { DEBUG_MODE } from '../config.js';

export class HUD {
    /**
     * Crée un nouveau HUD
     */
    constructor() {
        // Éléments DOM
        this.elements = {
            fps: document.getElementById('fps'),
            position: document.getElementById('position'),
            selectedBlock: document.getElementById('selected-block'),
            debugInfo: document.getElementById('debug-info')
        };

        // État
        this.frameCount = 0;
        this.lastFpsUpdate = performance.now();
        this.currentFps = 0;

        // Afficher/masquer le debug
        if (!DEBUG_MODE) {
            this.hideDebugInfo();
        }
    }

    /**
     * Met à jour le HUD
     * @param {Object} data - Données à afficher
     */
    update(data) {
        // Mettre à jour les FPS
        if (data.deltaTime) {
            this.updateFPS(data.deltaTime);
        }

        // Mettre à jour la position
        if (data.position) {
            this.updatePosition(data.position);
        }

        // Mettre à jour le bloc sélectionné
        if (data.selectedBlock !== undefined) {
            this.updateSelectedBlock(data.selectedBlock);
        }
    }

    /**
     * Met à jour l'affichage des FPS
     * @param {number} deltaTime - Temps écoulé
     */
    updateFPS(deltaTime) {
        this.frameCount++;
        const now = performance.now();
        const elapsed = now - this.lastFpsUpdate;

        // Mettre à jour toutes les 500ms
        if (elapsed >= 500) {
            this.currentFps = Math.round((this.frameCount * 1000) / elapsed);
            this.frameCount = 0;
            this.lastFpsUpdate = now;

            if (this.elements.fps) {
                this.elements.fps.textContent = `FPS: ${this.currentFps}`;
            }
        }
    }

    /**
     * Met à jour l'affichage de la position
     * @param {THREE.Vector3} position
     */
    updatePosition(position) {
        if (this.elements.position) {
            this.elements.position.textContent =
                `Position: (${Math.floor(position.x)}, ${Math.floor(position.y)}, ${Math.floor(position.z)})`;
        }
    }

    /**
     * Met à jour l'affichage du bloc sélectionné
     * @param {string} blockName
     */
    updateSelectedBlock(blockName) {
        if (this.elements.selectedBlock) {
            this.elements.selectedBlock.textContent = `Bloc: ${blockName}`;
        }
    }

    /**
     * Affiche un message temporaire
     * @param {string} message - Message à afficher
     * @param {number} duration - Durée en ms
     */
    showMessage(message, duration = 3000) {
        // Créer un élément de message temporaire
        const messageEl = document.createElement('div');
        messageEl.className = 'hud-message';
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px;
            border-radius: 10px;
            font-size: 18px;
            z-index: 1000;
            pointer-events: none;
        `;

        document.body.appendChild(messageEl);

        // Retirer après la durée
        setTimeout(() => {
            messageEl.remove();
        }, duration);
    }

    /**
     * Masque les informations de debug
     */
    hideDebugInfo() {
        if (this.elements.debugInfo) {
            this.elements.debugInfo.style.display = 'none';
        }
    }

    /**
     * Affiche les informations de debug
     */
    showDebugInfo() {
        if (this.elements.debugInfo) {
            this.elements.debugInfo.style.display = 'block';
        }
    }

    /**
     * Bascule l'affichage du debug
     */
    toggleDebugInfo() {
        if (this.elements.debugInfo) {
            const isVisible = this.elements.debugInfo.style.display !== 'none';
            if (isVisible) {
                this.hideDebugInfo();
            } else {
                this.showDebugInfo();
            }
        }
    }
}
