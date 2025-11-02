/**
 * Boucle de jeu principale
 * Gère la mise à jour et le rendu à intervalle fixe
 */

import { TARGET_FPS } from '../config.js';

export class GameLoop {
    /**
     * Crée une nouvelle boucle de jeu
     * @param {Function} updateCallback - Fonction appelée pour chaque mise à jour
     * @param {Function} renderCallback - Fonction appelée pour chaque rendu
     */
    constructor(updateCallback, renderCallback) {
        this.updateCallback = updateCallback;
        this.renderCallback = renderCallback;

        // Timing
        this.lastTime = performance.now();
        this.deltaTime = 0;
        this.fixedTimeStep = 1000 / TARGET_FPS; // 16.67ms pour 60 FPS
        this.accumulator = 0;

        // État
        this.isRunning = false;
        this.animationFrameId = null;

        // Statistiques
        this.frameCount = 0;
        this.fps = 0;
        this.lastFpsUpdate = performance.now();
    }

    /**
     * Démarre la boucle de jeu
     */
    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.lastTime = performance.now();
        this.loop();
    }

    /**
     * Arrête la boucle de jeu
     */
    stop() {
        this.isRunning = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    /**
     * Fonction de boucle principale
     */
    loop() {
        if (!this.isRunning) return;

        const currentTime = performance.now();
        const frameTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Limiter le frameTime pour éviter les gros sauts
        const cappedFrameTime = Math.min(frameTime, 250); // Max 250ms

        this.accumulator += cappedFrameTime;

        // Mise à jour à pas de temps fixe
        while (this.accumulator >= this.fixedTimeStep) {
            const dt = this.fixedTimeStep / 1000; // Convertir en secondes
            this.deltaTime = dt;

            // Appeler le callback de mise à jour
            if (this.updateCallback) {
                this.updateCallback(dt);
            }

            this.accumulator -= this.fixedTimeStep;
        }

        // Rendu
        if (this.renderCallback) {
            this.renderCallback(this.deltaTime);
        }

        // Calcul des FPS
        this.updateFPS();

        // Planifier la prochaine frame
        this.animationFrameId = requestAnimationFrame(() => this.loop());
    }

    /**
     * Met à jour les statistiques de FPS
     */
    updateFPS() {
        this.frameCount++;
        const now = performance.now();
        const elapsed = now - this.lastFpsUpdate;

        if (elapsed >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / elapsed);
            this.frameCount = 0;
            this.lastFpsUpdate = now;
        }
    }

    /**
     * Obtient le delta time actuel
     * @returns {number} Delta time en secondes
     */
    getDeltaTime() {
        return this.deltaTime;
    }

    /**
     * Obtient les FPS actuels
     * @returns {number}
     */
    getFPS() {
        return this.fps;
    }

    /**
     * Vérifie si la boucle est en cours d'exécution
     * @returns {boolean}
     */
    isActive() {
        return this.isRunning;
    }
}
