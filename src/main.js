/**
 * Point d'entrée principal du jeu
 * Initialise et démarre le jeu Minecraft Clone
 */

import { Game } from './game/Game.js';

/**
 * Fonction principale
 */
function main() {
    console.log('🎮 Initialisation du jeu Minecraft Clone...');

    // Créer l'instance du jeu
    const game = new Game();

    // Gérer l'écran de démarrage
    const startScreen = document.getElementById('start-screen');

    if (startScreen) {
        // Cacher l'écran de démarrage au clic
        startScreen.addEventListener('click', () => {
            startScreen.classList.add('hidden');

            // Attendre la fin de l'animation
            setTimeout(() => {
                startScreen.style.display = 'none';

                // Démarrer le jeu
                console.log('🚀 Démarrage du jeu...');
                game.start();
                console.log('✅ Jeu démarré avec succès !');
            }, 500);
        });
    } else {
        // Si pas d'écran de démarrage, démarrer directement
        game.start();
        console.log('✅ Jeu démarré avec succès !');
    }

    // Gérer les erreurs globales
    window.addEventListener('error', (event) => {
        console.error('❌ Erreur détectée:', event.error);
    });

    // Gérer la fermeture/rechargement de la page
    window.addEventListener('beforeunload', () => {
        game.dispose();
    });

    // Exposer le jeu globalement pour le debug
    if (window) {
        window.game = game;
        console.log('💡 Le jeu est accessible via window.game pour le debug');
    }

    // Afficher les contrôles dans la console
    console.log(`
    🎯 Contrôles du jeu :
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    🚶 ZQSD / ↑←↓→     - Déplacements
    👀 Souris          - Regarder autour
    💥 Clic gauche     - Détruire un bloc
    🧱 Clic droit      - Placer un bloc
    🔢 1-6             - Sélectionner un bloc
    🦘 Espace          - Sauter
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
}

// Attendre que le DOM soit chargé
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', main);
} else {
    main();
}
