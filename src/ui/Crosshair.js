/**
 * Gestionnaire du viseur (crosshair)
 * Affiche le réticule de visée au centre de l'écran
 */

export class Crosshair {
    /**
     * Crée un nouveau viseur
     */
    constructor() {
        this.element = document.getElementById('crosshair');
        this.isVisible = true;
    }

    /**
     * Affiche le viseur
     */
    show() {
        if (this.element) {
            this.element.style.display = 'block';
            this.isVisible = true;
        }
    }

    /**
     * Masque le viseur
     */
    hide() {
        if (this.element) {
            this.element.style.display = 'none';
            this.isVisible = false;
        }
    }

    /**
     * Bascule la visibilité du viseur
     */
    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }

    /**
     * Change la couleur du viseur
     * @param {string} color - Couleur CSS
     */
    setColor(color) {
        if (this.element) {
            const pseudo = this.element.querySelector('::before, ::after');
            if (pseudo) {
                pseudo.style.backgroundColor = color;
            }
        }
    }

    /**
     * Anime le viseur lors d'une action (tir, placement de bloc)
     */
    animate() {
        if (!this.element) return;

        // Ajouter une classe pour l'animation
        this.element.classList.add('crosshair-action');

        // Retirer après l'animation
        setTimeout(() => {
            this.element.classList.remove('crosshair-action');
        }, 200);
    }
}
