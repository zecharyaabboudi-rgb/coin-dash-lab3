# Coin Dash: Lab 3 (retro edition)

Collect coins, avoid drones, and survive a 45-second round that gets harder as it goes.
Move with arrow keys or WASD; press R to restart.

This repository started from the Coin Dash template (`checkpoint-start` tag) and gained three
features during Lab 3, each built by its own coding agent on its own branch and worktree.

## Run it locally

Everything is in the repository: no package to install, no build step, no backend, and nothing
is fetched from the network. Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

and open `http://localhost:8000` (use Ctrl+F5 after pulling changes).

## Features added in Lab 3

| Feature | What you see in the game | Tuning in `settings.js` |
|---|---|---|
| **Speed boost + coin magnet** | Every ~10 s a cyan star appears for ~6 s. Taking it gives 5 s of 1.6x speed with a trail, and pulls the coin toward you when it is within 150 px. HUD shows `Boost: Ns`. | `COIN_DASH.powerups` |
| **Retro arcade look** | Green CRT palette, scanlines, outlined shapes, amber monospace HUD, floating `+1` on every coin, screen shake and red flash when a drone hits you. Visual only: no gameplay change. | `COIN_DASH.theme`, `COIN_DASH.colors`, `style.css` |
| **Difficulty ramp + high score** | Every 15 s the level goes up (max 3): drones get 15% faster and one extra drone spawns away from you. Top-right HUD shows `Level N  Best: N`. The best score is kept in the browser (`localStorage`, key `coinDash.best`) and the end panel says `New best!` when you beat it. | `COIN_DASH.difficulty` |

## How it was built

Solo lab (instructor approved). Lab window: 2026-12-03, 11:20–12:15 Israel time (UTC+02:00).

- One coordinating Claude Code session (setup, briefs, review, merging, README, report).
- Three feature sessions, each in its own worktree, started from written briefs:
  - **Power-ups (delegated):** the agent launched two parallel subagents, one per option.
    Option A, a shield, and option B, speed boost + magnet. **B was chosen.**
  - **Visuals (delegated):** two parallel subagents. Option A, neon glow + particles, and
    option B, retro arcade. **B was chosen.**
  - **Difficulty (hands-on):** one agent that asked questions and was answered directly, no subagents.
- Each option was played in its own worktree and its diff was reviewed before merging.
  The winner was fast-forwarded onto its feature branch and merged into `main` with `--no-ff`.
  `main` was played after each merge and pushed only after that.

## Branches

| Branch | Status |
|---|---|
| `main` | The combined game: all three features. |
| `feature/powerups`, `feature/powerups-b` | Speed boost + magnet, merged. |
| `feature/powerups-a` | Shield alternative, **not merged** (kept for comparison). |
| `feature/visuals`, `feature/visuals-b` | Retro arcade, merged. |
| `feature/visuals-a` | Neon alternative, **not merged** (kept for comparison). |
| `feature/difficulty` | Difficulty ramp + high score, merged. |
| tag `checkpoint-start` | The clean shared starting point. |

See the history with `git log --graph --oneline --decorate --all`.

## Integration notes

All three features changed the same places in `game.js` (end of `create()`, the HUD line in
`update()`, end of `finish()`) and the same `colors` line in `settings.js`, so two of the three
merges had conflicts:

- **Visuals into main:** kept both `setupPowerups()` and `setupRetroTheme()`, took the retro
  colours, kept both settings blocks. The power-up pickup and boost tint were green and nearly
  invisible on the green retro screen, so they were recoloured cyan.
- **Difficulty into main:** added difficulty's three hooks, methods and settings to the combined
  file. Integration fixes: shortened the left HUD spacing so it no longer runs into the new
  `Level/Best` text, styled that text like the retro HUD, and gave drones spawned at level-up the
  same outline as the original ones.

## Files

- `index.html`: page and script loading.
- `style.css`: page appearance (retro theme).
- `settings.js`: round duration, speeds, colours, and the `powerups`, `theme` and `difficulty` settings.
- `game.js`: scene, input, collisions, score, end of round, plus the power-up, retro-effects and difficulty methods.
- `vendor/phaser-3.90.0.min.js`: the pinned Phaser runtime, byte for byte the file published at
  `https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js` (SHA-256 checked at the start
  of the lab); `vendor/LICENSE.phaser.txt` is its MIT licence.
- `.claude/skills/lab-report/`: lab-report skill and offline report page; `.agents/skills/lab-report` links to it for Codex.
- `.gitignore`: keeps generated reports (`reports/`) out of Git.

The game draws its own shapes; there are no image or audio assets. The authored files are under
the MIT licence in LICENSE.txt. Original starter game: https://www.avivz.net/coin-dash/
