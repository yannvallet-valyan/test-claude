# Minecraft Clone - Browser Game

Un mini-jeu inspiré de Minecraft pour navigateur web avec une architecture modulaire professionnelle.

## 🎮 Fonctionnalités

- Génération de terrain procédurale avec chunks optimisés
- Système de blocs (herbe, terre, pierre, bois, eau)
- Physique et collisions AABB
- Contrôles à la première personne
- Placement et destruction de blocs
- Inventaire de blocs
- Interface HUD avec viseur

## 🛠️ Technologies

- **Three.js** - Rendu 3D
- **JavaScript ES6+** - Modules natifs
- **HTML5 / CSS3** - Interface

## 📁 Architecture

```
minecraft-clone/
├── index.html              # Point d'entrée HTML
├── src/
│   ├── main.js            # Point d'entrée JavaScript
│   ├── config.js          # Configuration et constantes
│   ├── game/              # Logique de jeu
│   │   ├── Game.js
│   │   └── GameLoop.js
│   ├── world/             # Génération du monde
│   │   ├── World.js
│   │   ├── Chunk.js
│   │   ├── Block.js
│   │   └── TerrainGenerator.js
│   ├── player/            # Contrôles et physique joueur
│   │   ├── Player.js
│   │   ├── Controls.js
│   │   └── Physics.js
│   ├── rendering/         # Rendu 3D
│   │   ├── Renderer.js
│   │   ├── Camera.js
│   │   └── Lighting.js
│   └── ui/                # Interface utilisateur
│       ├── HUD.js
│       ├── Crosshair.js
│       └── Inventory.js
└── assets/
    ├── textures/
    └── styles/
        └── style.css
```

## 🚀 Installation

1. Cloner le repository
```bash
git clone <repository-url>
cd minecraft-clone
```

2. Lancer un serveur local
```bash
npm start
# ou
python3 -m http.server 8000
```

3. Ouvrir dans le navigateur
```
http://localhost:8000
```

## 🎯 Contrôles

- **ZQSD / ↑←↓→** - Déplacements
- **Souris** - Regarder autour
- **Clic gauche** - Détruire un bloc
- **Clic droit** - Placer un bloc
- **1-6** - Sélectionner un type de bloc
- **Espace** - Sauter

## 🏗️ Principes d'architecture

- **Séparation des responsabilités** - Chaque classe a un rôle unique
- **Modules ES6** - Import/export natifs
- **JSDoc** - Documentation du code
- **Configuration centralisée** - Toutes les constantes dans config.js
- **Code lisible** - Nommage explicite et indentation cohérente

## 📝 Contribution

1. Créer une branche pour votre fonctionnalité
2. Commiter avec des messages clairs
3. Respecter l'architecture modulaire existante
4. Tester dans le navigateur avant de push

## 📄 Licence

MIT
