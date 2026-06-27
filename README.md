# 🎮 What Are We Doing? - Decision Games App

> Can't decide? Let the game handle it 😎

Une application web de mini-jeux interactifs et animés pour prendre des décisions en groupe de façon fun et aléatoire.

## 🕹️ Fonctionnalités

- **Pick Activity** - Choisis une activité parmi plusieurs options avec animation
- **Who Chooses** - Désigne aléatoirement un joueur parmi le groupe
- **Spin Wheel** - Roue de la fortune personnalisable

### Mini-jeux disponibles
- 🥊 Box Fight
- 🚗 Car Race
- 🪙 Coin Flip
- 💃 Dance Battle
- 🍀 Lucky Picker
- 🏃 Running Race

## 🛠️ Stack technique

- **React 19** + TypeScript
- **Vite 8**
- **Tailwind CSS 4**
- **Framer Motion** + **GSAP** (animations)
- **Lottie React** (animations vectorielles)
- **canvas-confetti** (effets de célébration)
- **react-icons**

## 🚀 Lancer le projet

```bash
npm install
npm run dev
```

Ouvre [http://localhost:5173](http://localhost:5173) dans ton navigateur.

## 📦 Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Démarrage en développement avec HMR |
| `npm run build` | Build de production |
| `npm run preview` | Prévisualiser le build de production |
| `npm run lint` | Linter le code avec oxlint |

## 📁 Structure du projet
src/

├── components/

│   ├── games/          # Mini-jeux (BoxFight, CarRace, CoinFlip...)

│   ├── AnimatedButton.tsx

│   ├── Avatar.tsx

│   ├── GlassCard.tsx

│   └── ParticleBackground.tsx

├── context/

│   └── GameContext.tsx  # État global de l'app

├── hooks/

│   ├── useSecureRandom.ts

│   └── useSound.ts

├── pages/

│   ├── Home.tsx

│   ├── PickActivityGame.tsx

│   ├── SpinWheelGame.tsx

│   └── WhoChoosesGame.tsx

└── utils/

└── confetti.ts

## 👥 Équipe

- **Janvier LENGOUALAMA** - Étudiant en IA & Data Science @ aivancity Paris-Cachan
- **Abdel Raim NSANGOU** - Étudiant en IA & Data Science @ aivancity Paris-Cachan

## 📄 Licence

MIT