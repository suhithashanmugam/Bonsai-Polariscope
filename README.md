# Bonsai Polariscope (`G0648`)

A 2D HTML5 Canvas adventure puzzle game set across stepped miniature Japanese bonsai garden terraces. Guide your explorer across tranquil terraces, rotate intersecting optical polariscope filters to expose hidden photoelastic stress lines inside transparent crystal bridges, align connected optical puzzle nodes, time color-coded energy barriers, and weave past moving branch-knot hazards to harmonize all five sanctuaries.

---

## Features

- **Miniature Japanese Bonsai Environment**: Layered misty mountains, distant pagoda silhouettes, animated water ripples, swimming koi fish, drifting petals and fireflies, mossy masonry terraces, bonsai trees, bamboo, ferns, lotus pads, stone lanterns, and level-specific scenic atmosphere accents.
- **Interactive Rotating Polariscope**: Dual cyan/violet optical lens filters with bronze-and-cedar pruning handles, central gear hub, light rays, and smooth 360° angle rotation that reveals embedded stress lines inside crystal spans.
- **Photoelastic Stress-Line & Bridge Activation System**: Inspect crystal bridges across multiple deck shapes (`arched`, `scurve`, `faceted`, and `straight`), align filter polarization within level tolerances, highlight all hidden stress lines, and unlock barriers once aligned.
- **Color-Coded Barrier Cycle (`Red` → `Amber` → `Cyan`)**: Each bridge barrier cycles dynamically through distinct visual seals and wave transitions; players must match both filter polarization and the required barrier phase (`Red`, `Amber`, or `Cyan`) to unlock safe crossing.
- **Connected Optical Puzzle Nodes & Relays**: Standalone and chained relay nodes (`Relay Node 2A → 2B`, `Apex Node 3A → 3B`) power linked crystal bridges with animated energy conduits.
- **Moving Branch-Knot Hazards & Vitality System**: Overgrowing briar hazards travel along visible dashed patrol paths (`horizontal`, `vertical`, `orbit`, and `pulse`) with obstacle-safe pushback, temporary invulnerability frames, and a 4-heart Vitality counter (`♥♥♥♥`).
- **Complete UI & Session Controls**:
  - Animated **Main Menu** with **Start Game**, **How to Play**, and direct **Level Selection** (Levels 1–5).
  - Step-by-step interactive **Level 1 Tutorial** (skippable or dismissible).
  - Real-time responsive **HUD** showing Level, Score, Vitality, Filter Angle, Highlighted Stress Lines, Bridges, Nodes, Barrier Phase countdown, Progress bar, and live Objective strip.
  - Synthesized **Web Audio API** garden ambience and sound effects with an interactive **Sound ON / OFF** toggle.
  - Full **Pause / Resume** (`P` / `Esc`), **Restart Confirmation** (`R`), **Level Complete** transitions, **Game Over** recovery (`Try Again` / `Main Menu`), and a **Grand Sanctuary Victory** screen unlocked after clearing all five levels.
- **Responsive Desktop & Mobile Design**: Viewport-scaled `1280×720` logical canvas stage, flexible multi-breakpoint HUD grid, keyboard focus-visible rings, and mouse/touch tap-to-walk & drag-to-rotate support.

---

## Technologies Used

- **HTML5**: Semantic document structure, ARIA live regions/dialogs, HUD containers, and `<canvas>` viewport ([index.html](index.html)).
- **CSS3**: Nature-inspired custom properties, responsive Flex/Grid HUD & modal layouts, media queries (`1380px`, `1120px`, `760px`, `520px`, and `prefers-reduced-motion`), and keyframe animations ([style.css](style.css)).
- **Vanilla JavaScript (ES6+)**: Game loop, delta-time simulation, custom 2D Canvas rendering, terrace/bridge geometry & ellipse collision solver, interactive optical puzzle mechanics, and Web Audio synthesizer ([game.js](game.js)).
- **HTML5 Canvas 2D API & Web Audio API**: Real-time layered rendering and procedural low-latency sound effects without external frameworks or audio file dependencies.

---

## Five-Level Progression

| Level | Name | Theme & Mechanics |
| :---: | :--- | :--- |
| **01** | **Zen Garden** | Beginner-friendly terrace with step-by-step tutorial, 1 straight crystal bridge (`045°`, Cyan), 3 hidden stress lines, generous `18°` alignment tolerance, and `5.2s` barrier phases. |
| **02** | **Colorful Canopy** | Multi-colored canopy atmosphere introducing 3 bridge shapes (`arched`, `scurve`, `faceted`), 3 optical puzzle nodes, `Red / Amber / Cyan` barrier timing, `13°` tolerance, and 3 moving branch-knot hazards. |
| **03** | **Crystal Terrace** | Luminous quartz terrace featuring 3 refractive crystal spans (`13` stress lines), sharper `10°` polarization alignment, `3.1s` barrier phases, and **4 connected puzzle nodes** including a chained relay (`Relay Node 2A → 2B`). |
| **04** | **Overgrowth Valley** | Dense emerald overgrown valley with hanging vine canopy accents, **5 moving branch-knot hazards** (`vertical`, `horizontal`, `orbit`), 2 optical nodes, and faster but fair `2.25s` barrier phases. |
| **05** | **Polariscope Master** | Final twilight conservatory combining all mechanics: 3 crystal spans (`15` stress lines), tight `8°` polarization tolerance, brisk `2.05s` barrier phase transitions, 4 connected nodes (`Apex Node 3A → 3B`), and 5 varied moving hazards (`horizontal`, `orbit`, `vertical`, `pulse`). |

> **Victory Requirement**: Completing all **5 unique levels** (`Zen Garden` through `Polariscope Master`) unlocks the **Grand Sanctuary Victory** screen displaying your cumulative campaign score and `5 / 5` completion tally.

---

## Controls & Instructions

### Movement
- **`W` / `S`** or **`↑` / `↓`**: Move vertically across terraces and bridges.
- **`Tab`** or **`Mode: Filter / Walk` button**: Toggle whether **`A` / `D`** and **`←` / `→`** rotate filters (`Filter` mode, default) or walk horizontally (`Walk` mode).
- **Mouse Click / Touch Tap** on a walkable terrace or activated bridge: Move smoothly toward the selected destination.

### Polariscope & Puzzle Activation
- **`A` / `D`**, **`←` / `→`** *(in Filter mode)*, **`Q` / `E`**: Rotate the active polariscope lens or nearby/hovered optical node.
- **Mouse Wheel** or **Click & Drag** on the polariscope lens / puzzle node *(or Right-Click Drag anywhere on canvas)*: Precision-rotate optical filters or dial nodes.
- **`Space`**, **`Enter`**, or **Click / Tap** directly on an aligned node or crystal span:
  1. Energize any required upstream relay/puzzle nodes when aligned.
  2. Aim the polariscope over a crystal bridge until all embedded stress lines glow emerald (`Aligned ✓`).
  3. Wait for the barrier phase (`Red ◆`, `Amber ◈`, or `Cyan ◇`) to match the span's medallion, then activate to cross.

### System & Menu Shortcuts
- **`P`** or **`Esc`**: Pause / Resume gameplay (or close open modals).
- **`R`**: Open the **Restart Level** confirmation dialog.
- **Top HUD Buttons**: Toggle **Mode**, **Sound ON / OFF**, **Pause**, **Restart**, or return to **Menu**.

---

## How to Run Locally

Because **Bonsai Polariscope** uses pure client-side HTML, CSS, and JavaScript with zero external build dependencies, you can run it locally in two simple ways:

### Option 1: Open Directly in a Browser
1. Clone or download this repository.
2. Open `index.html` directly in any modern desktop or mobile browser (Chrome, Edge, Firefox, Safari).

### Option 2: Serve Over Local HTTP *(Recommended)*
```bash
# Using Python 3
python -m http.server 8080

# Or using Node.js (npx)
npx serve .
```
Then open `http://localhost:8080` (or the printed port) in your browser.

---

## Project Folder Structure

```text
Bonsai-polariscope/
├── index.html   # Page shell, HUD layout, overlays (Main Menu, Tutorial, Pause, Restart, Level Complete, Game Over, Victory)
├── style.css    # Botanical theme styling, glass/modal effects, animations, and responsive desktop/tablet/mobile rules
├── game.js      # Complete 2D Canvas engine, levels 1–5 data, collision/hazard/polariscope mechanics, and Web Audio synthesizer
└── README.md    # Project documentation, level guide, controls, and local setup instructions
```

---

## Credits & Acknowledgements

- **Concept & Implementation**: Bonsai Polariscope (`G0648`) built with custom HTML5 Canvas 2D rendering and procedural Web Audio API sound design.
- **Visual Inspiration**: Traditional Japanese *niwaki* & miniature bonsai gardens, *karesansui* raked zen stone terraces, and photoelastic polariscopy optics.
