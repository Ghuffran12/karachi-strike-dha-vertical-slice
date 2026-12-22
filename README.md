# KARACHI STRIKE — DHA Vertical Slice

A browser-based third-person action-survival game foundation built with React, Vite, Three.js / React Three Fiber, Rapier integration, Zustand and Howler-ready audio architecture.

> **Milestone status:** this repository is an early playable DHA chapter vertical slice, not the complete game described in the master brief. It contains a procedural blockout environment and working core loop. The other four story chapters, six competitive maps, authored cinematic assets, full animation/audio production, full NPC simulation, mobile touch controls and multiplayer are not implemented yet.

## Requirements
- Node.js 20+
- npm 10+

## Install and run
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Controls
| Action | Control |
|---|---|
| Move | WASD |
| Sprint | Shift |
| Fire | Left mouse button |
| Reload | R |
| Interact / collect | E |
| Use medkit | H |
| Inventory | I |
| Pause | Escape |

The mouse click fires along the current third-person camera direction. Move to line up a shot. Aim/zoom and free mouse-look are planned follow-up tasks.

## Current DHA chapter loop
1. Start a new game from the title screen.
2. Locate the emergency radio pickup in the central commercial block and press E nearby.
3. Return to the survivor checkpoint and press E.
4. Reach the evacuation checkpoint near the starting area and press E.
5. Fight infected, collect ammo/medical/armour supplies, reload and heal as needed.

## Implemented
- Procedural 3D DHA-inspired streets and building blockout.
- Third-person movement and follow camera.
- Basic building-boundary collision.
- Seven active infected with dormant-to-pursuit behaviour and attack damage.
- Hitscan-style firing, enemy health, kills and score.
- Player health and armour, medkits, ammo and reload.
- Interactive radio, ammo, medkit and armour pickups.
- Three-step mission progression, HUD, inventory, pause/restart and local save.
- Responsive HUD styling and Vercel SPA rewrite configuration.

## Not yet implemented
- Final cinematic opening and ending, dialogue/subtitle system.
- Authored character, zombie and environment models/animations.
- Full navigation mesh/pathfinding, complex enemy classes and boss encounter.
- Civilian/animal AI and rescue escort behaviours.
- Real audio assets and dynamic soundtrack.
- Full equipment selection, character selection, settings and graphics presets.
- Touchscreen joystick and mobile action controls.
- Remaining Karachi chapters, six competitive maps and additional modes.
- Automated gameplay test suite and device performance certification.

## Project structure
```text
src/
  game/       Three.js scene, world data and gameplay entities
  store/      Zustand gameplay state and local save
  styles.css  HUD and menu styling
  App.jsx     Main menu and game HUD
  main.jsx    Application entry point
```

## Deployment to Vercel
Import the repository into Vercel. Use the default Vite settings:
- Build command: `npm run build`
- Output directory: `dist`

`vercel.json` includes a single-page-app rewrite. No backend or external API is required for this milestone.

## Asset policy
The current milestone uses procedural geometry and CSS rather than external image URLs or unlicensed game assets. Replace blockout geometry with original or appropriately licensed GLB/GLTF assets as production advances.
