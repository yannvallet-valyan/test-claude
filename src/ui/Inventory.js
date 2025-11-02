/**
 * Gestionnaire de l'inventaire UI
 * Affiche et gère les slots de l'inventaire du joueur
 */

import { INVENTORY_SIZE, BLOCK_CONFIG } from '../config.js';

export class Inventory {
    /**
     * Crée un nouveau gestionnaire d'inventaire UI
     * @param {Player} player - Référence au joueur
     */
    constructor(player) {
        this.player = player;
        this.container = document.getElementById('inventory');
        this.slots = [];

        this.initialize();
    }

    /**
     * Initialise l'interface de l'inventaire
     */
    initialize() {
        if (!this.container) return;

        // Vider le container
        this.container.innerHTML = '';

        // Créer les slots
        for (let i = 0; i < INVENTORY_SIZE; i++) {
            const slot = this.createSlot(i);
            this.slots.push(slot);
            this.container.appendChild(slot);
        }

        // Mettre à jour l'affichage initial
        this.update();
    }

    /**
     * Crée un slot d'inventaire
     * @param {number} index - Index du slot
     * @returns {HTMLElement}
     */
    createSlot(index) {
        const slot = document.createElement('div');
        slot.className = 'inventory-slot';
        slot.dataset.slot = index;

        // Numéro du slot (touche)
        const slotNumber = document.createElement('span');
        slotNumber.className = 'slot-number';
        slotNumber.textContent = index + 1;
        slot.appendChild(slotNumber);

        // Nom du bloc
        const blockName = document.createElement('span');
        blockName.className = 'block-name';
        slot.appendChild(blockName);

        // Événement de clic
        slot.addEventListener('click', () => {
            this.selectSlot(index);
        });

        return slot;
    }

    /**
     * Sélectionne un slot
     * @param {number} index - Index du slot
     */
    selectSlot(index) {
        if (index >= 0 && index < INVENTORY_SIZE) {
            this.player.selectSlot(index);
            this.update();
        }
    }

    /**
     * Met à jour l'affichage de l'inventaire
     */
    update() {
        for (let i = 0; i < this.slots.length; i++) {
            const slot = this.slots[i];
            const blockType = this.player.inventory[i];

            // Mettre à jour le nom du bloc
            const blockName = slot.querySelector('.block-name');
            if (blockName && blockType !== undefined) {
                const config = BLOCK_CONFIG[blockType];
                blockName.textContent = config ? config.name : 'Vide';

                // Appliquer la couleur du bloc comme fond
                if (config && config.color !== undefined) {
                    const color = '#' + config.color.toString(16).padStart(6, '0');
                    slot.style.backgroundColor = color + '80'; // 50% transparence
                }
            }

            // Marquer le slot sélectionné
            if (i === this.player.selectedSlot) {
                slot.classList.add('selected');
            } else {
                slot.classList.remove('selected');
            }
        }
    }

    /**
     * Ajoute un bloc à l'inventaire
     * @param {number} blockType - Type de bloc
     * @returns {boolean} True si ajouté avec succès
     */
    addBlock(blockType) {
        // Vérifier si le bloc existe déjà
        const existingIndex = this.player.inventory.indexOf(blockType);
        if (existingIndex !== -1) {
            this.player.selectSlot(existingIndex);
            this.update();
            return true;
        }

        // Chercher un slot vide
        const emptyIndex = this.player.inventory.indexOf(0);
        if (emptyIndex !== -1) {
            this.player.inventory[emptyIndex] = blockType;
            this.player.selectSlot(emptyIndex);
            this.update();
            return true;
        }

        return false; // Inventaire plein
    }

    /**
     * Retire un bloc de l'inventaire
     * @param {number} index - Index du slot
     */
    removeBlock(index) {
        if (index >= 0 && index < INVENTORY_SIZE) {
            this.player.inventory[index] = 0; // 0 = vide
            this.update();
        }
    }

    /**
     * Affiche l'inventaire
     */
    show() {
        if (this.container) {
            this.container.style.display = 'flex';
        }
    }

    /**
     * Masque l'inventaire
     */
    hide() {
        if (this.container) {
            this.container.style.display = 'none';
        }
    }

    /**
     * Bascule la visibilité de l'inventaire
     */
    toggle() {
        if (this.container) {
            const isVisible = this.container.style.display !== 'none';
            if (isVisible) {
                this.hide();
            } else {
                this.show();
            }
        }
    }
}
