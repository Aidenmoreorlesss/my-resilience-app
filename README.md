# my-resilience-app
## Development Session — December 3, 2026

### Today's Goal
Build, test, and complete Version 1 (MVP) and Version 2 upgrades for **Resilience Runner**, a high-difficulty web game designed to test teens' frustration tolerance and teach resilience.

### Client Problem
Teens often get frustrated and want to give up when tasks or games feel too difficult. They need an engaging experience that challenges their timing while rewarding persistence, bouncing back after mistakes, and gradual improvement.

### Developer Decisions
- **Choice:** Version 2 Recipe A — Multiple Unlockable Levels (increasing obstacle speed and spawn rate), Recipe B — Moving Platforms, and Recipe C — Save Highest Level with `localStorage`.
- **Reason:** Unlocking new levels helps the player test their resilience as the game gets harder, moving platforms add timing variety above hazards, and saving the best level lets players track their progress across sessions.

### Work Completed
- Set up the HTML boilerplate, CSS bright gradient styling, and JavaScript `<canvas>` game loop (`index.html`, `style.css`, `script.js`, `README.md`).
- Built dinosaur jump physics with gravity and Spacebar controls.
- Added scrolling red spikes, dark ground gaps, and elevated orange moving platforms.
- Implemented collision detection, a 3-life retry system with encouraging resilience quotes, and a 0%–100% Resilience Meter.
- Added multi-level progression and browser `localStorage` persistence for the player's Best Level.

### Features
- [x] Feature 0: Project Setup & HTML Boilerplate
- [x] Feature 1: Bright, Colorful Game Screen & HUD
- [x] Feature 2: Dinosaur Character & Spacebar Jump Physics
- [x] Feature 3: Moving Obstacles (Spikes & Gaps)
- [x] Feature 4: Collision Detection, 3 Lives & Retry Messages
- [x] Feature 5: Resilience Meter (0%–100%) & Level Completion
- [x] Feature 6 (V2): Multiple Unlockable Levels with Increasing Speed
- [x] Feature 7 (V2): Moving Platforms Above Hazards
- [x] Feature 8 (V2): Persistent Best Level Saved with `localStorage`

### Code Connection
**Concept:** HTML `<canvas>`, JavaScript Event Listeners (`keydown`), DOM `.textContent`, and `localStorage`.

**What it does:** `<canvas>` draws and animates the dinosaur, platforms, and obstacles 60 times per second; `keydown` listens for the Spacebar; `.textContent` updates the HUD stats; and `localStorage` saves the player's highest unlocked level in the browser.

**My understanding:** [Write 1–2 sentences in your own words explaining how one part of your code works.]

### Testing
**What I tested:** Tested Spacebar jumping, landing on moving platforms, losing lives to spikes and gaps, reading motivational retry messages, reaching 100% Resilience to unlock Level 2, and refreshing the page in Live Preview to verify Best Level persistence.

**Result:** Confirmed working in Live Preview.

### Debugging
**Problem:** No major bugs reported; reviewed full `index.html` structure to verify placement of the `Best Level` HUD element.

**What I tried:** Verified element IDs matched between `index.html` and `script.js`.

**Status:** Resolved.

### AI Assistance
App Development Coach helped break the project into small features, provided commented starter code and explanations, and guided testing and version control milestones while I selected the features and tested each step.

### Next Session
Deploy the live game using GitHub Pages, verify the public link works, and submit the final project.