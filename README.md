# GSO: Graphics Settings Optimizer by Qeo

A small Windows desktop app that reads your hardware, finds the games installed on your PC, and gives you four ready-to-use settings lists: **Max Performance**, **Performance**, **Balanced**, and **Quality**. FPS numbers are labelled estimates, and everything runs on your machine. The app makes no network calls unless you turn on the optional AI assist.

```
Scan hardware  →  Pick a game  →  Four preset cards, copy or export
```

---

## Requirements

- Windows 10 or 11 (x64)
- Python 3.11+ (tested on 3.14)
- Optional: `nvidia-smi` on PATH for exact VRAM, and PowerShell for the system drive type. Missing fields show as `unknown` and can be edited by hand.

## Install and run

```bat
cd "Qeo GSO"
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
python run.py
```

Useful flags for a source checkout:

```bat
python run.py --scan-only                 :: hardware table and warnings, no window
python run.py --detect-only               :: installed games and the settings read from each
python run.py --detect-only --game-dir "E:\Games"   :: include a folder no launcher knows
python run.py --version
```

## Build the .exe

```bat
python -m PyInstaller gso.spec
```

Output is `dist/GSO.exe`, a single windowed file with no installer. The data files and fonts are packed inside. The first launch takes a few seconds while it unpacks. Rebuild after changing `games.json`, or add games through `gso-user-games.json` without rebuilding.

---

## Using it

**1. Scan hardware.** The app reads CPU, GPU, driver version and date, VRAM, RAM, system drive type, resolution, refresh rate, and Windows build through WMI. Each call has its own timeout. The table shows what was detected and what wasn't. You can type corrections into any row, and the engine uses them.

**2. Pick a game.** Installed games appear automatically. GSO reads the Steam, Epic, and GOG catalogues and the Windows uninstall list, then reads the settings file each game writes for itself. Cards show `installed - Steam` (or the source) and which file the settings came from. Eight curated titles also ship as a fallback for games you don't have installed: Cyberpunk 2077, Counter-Strike 2, Elden Ring, GTA V, Forza Horizon 5, Apex Legends, Valorant, and Red Dead Redemption 2. Filter by name or engine, tick **Installed here only** to hide the rest, and press **Re-detect installs** after adding a game.

**3. Read the presets.** Four cards show the target, estimated FPS range, full settings list, and a one-line trade-off. Change the target resolution (`My panel / 1080p / 1440p / 4K`) to recalculate. You can copy a card, copy all four, or export a `.txt` report.

| Preset | Target | What it does |
|---|---|---|
| Max Performance | 120+ FPS | Every switch with a Low, Off, or Minimum option goes to it. |
| Performance | 120+ FPS | High-cost effects drop first. Textures and resolution scale stay readable. |
| Balanced | Highest FPS without visible loss | Only expensive, barely noticeable switches are trimmed. |
| Quality | 80–90 FPS | Everything the hardware can hold. If one switch breaks 80 FPS, the most demanding one is lowered and flagged. |

Warnings appear under the header for: under 8 GB RAM, an HDD system drive, no dedicated GPU, a driver older than 12 months, a display below 60 Hz, 4 GB or less VRAM, and any values that stayed unknown.

---

## How estimates work

**Hardware score.** GSO doesn't use a model list. It reads the vendor's naming scheme. For example, `RTX 4060 Ti` is Ada (family `40`), position `60` on that family's curve, with a `Ti` bump. This means new cards land between their neighbours without needing an update. CPU scores come from the microarchitecture, thread count, clock, and cache.

**Settings ladder.** The GPU score is the frame rate at the game's High preset. The engine then moves through the settings ladder. Resolution factors are 1.00 (1080p), 0.80 (ultrawide), 0.68 (1440p), and 0.42 (4K). Each game's `fps_swing`, `cpu_heaviness`, and `fps_ceiling` come from `games.json`. The CPU sets a frame ceiling, and running out of VRAM applies a penalty. The same inputs always produce the same four presets.

Detected games have no hand-written numbers. Their engine family supplies the coefficients, and the card says so.

**Settings files.** GSO ranks candidate files and reads INI, Source `.cfg`/`.vcfg`, JSON, and XML. Only switches with values that can be ordered from cheap to expensive become settings. Option labels come from the file or from the engine's own ladder, never from a guess.

**Read-only.** GSO opens manifests and settings files but never writes to them. Installed-game results are cached in `gso-installed-games.json`.

---

## Adding a game

Most games are found automatically. Add one by hand only if you want to plan for a game you don't have installed.

Edit `gso/data/games.json` (or add it to `gso-user-games.json` beside the settings file, which doesn't need a rebuild):

```json
{
  "id": "hogwarts-legacy",
  "name": "Hogwarts Legacy",
  "year": 2023,
  "engine": "Unreal Engine 4",
  "summary": "One line the user sees on the card.",
  "fps_factor": 0.9,
  "cpu_heaviness": 1.0,
  "fps_swing": 0.65,
  "vram_gb_at_max": 10,
  "ray_tracing": true,
  "settings": [
    {
      "key": "shadow_quality",
      "label": "Shadow Quality",
      "options": ["Low", "Medium", "High", "Ultra"],
      "cost": "high",
      "impact": "medium",
      "category": "shadows",
      "floor": 1
    }
  ]
}
```

Key rules:

- **`options` must be ordered cheapest to most expensive.** The engine reads position, not wording.
- **Use only settings the game actually has**, with the names from its own menu.
- `cost` and `impact` are `low`, `medium`, or `high`.
- `floor` is the lowest index Performance, Balanced, and Quality will go to. Max Performance ignores it.
- `requires_rt` and `vram_sensitive` are optional flags for ray tracing and VRAM.
- `category` should be one of: `display, resolution, textures, lighting, shadows, effects, post, viewdistance, geometry, raytracing, general`.
- A malformed entry is skipped. To see why, run:

```bat
python -c "from gso.engine.data import load_games; print(load_games()[1])"
```

## Fixing a wrong GPU or CPU

GSO scores any part it's given, but an unusual OEM name can land in the wrong family. Fix it in this order:

1. **Edit the row in step 1** with the retail name, such as `NVIDIA GeForce RTX 4060 Ti`. The correction is remembered.
2. **Pin a tier** in `gso-settings.json`: `"tier_overrides": {"gpu_tier": "mid", "cpu_tier": "high"}`, then restart. Cards show `set by you`.
3. **Use AI assist** (below) to suggest a tier. You confirm before it's saved.

Confidence labels: `scored from specs`, `family extrapolated`, `not recognised - default used`, `set by you`.

---

## Optional AI assist

Off by default. When enabled in **Settings**, it can:

- explain each preset's trade-offs in plain language;
- suggest a tier for an unrecognised GPU or CPU, for you to confirm;
- draft settings for a game without a readable settings file. Drafts stay unused until you approve them.

It cannot invent FPS numbers (those are stripped from AI text), recommend settings outside the game's data, or send anything without consent. Before the first request, a dialog lists exactly what will be sent: the hardware summary and the game name. No file paths or account IDs.

Your API key is stored in Windows Credential Manager via `keyring`, never in plain text. Anthropic, OpenAI, and OpenAI-compatible endpoints are supported. If a request fails or no key is set, local results keep showing.

---

## Privacy

No accounts, telemetry, analytics, or update checks. The only outbound traffic is the AI assist, and only when it's enabled and you've accepted the consent dialog.

Local files, all beside the settings file: `gso-settings.json` (theme, resolution, extra game folders, AI preferences), `gso-installed-games.json` (last scan), and optionally `gso-user-games.json`. None contain an API key. In the built .exe, these live in `%LOCALAPPDATA%\Qeo\GSO\` if the program folder isn't writable.

---

## Tests

```bat
python -m pytest tests -q
```

About 365 tests run in roughly 30 seconds, with no network, real WMI, or game folders. They cover the two fake profiles (low-end and high-end), the hardware scorer against published benchmarks, `games.json` validation, install and settings-file parsing, the AI assist with a mock client, theme contrast (WCAG AA), and the UI driven offscreen. A tripwire blocks any live HTTP call during tests.

## Project layout

```
gso/
  app.py          start-up
  config.py       settings persistence
  paths.py        source checkout and .exe resolve the same paths
  data/           games.json
  resources/      icon, fonts, licenses
  scan/           hardware, installs, game settings files, models
  engine/         tiers, recommend, autogame, warnings, report
  theme/          tokens and generated stylesheet
  ui/             window, pages, dialogs, widgets
  ai/             opt-in assist
tests/            pytest suite
run.py            entry point
gso.spec          PyInstaller spec
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| Several fields show `unknown` | WMI didn't respond. Type the values into the table. |
| VRAM is wrong or missing | `nvidia-smi` isn't on PATH. Edit the VRAM row. |
| GPU placed in the wrong tier | Use the plain retail name, pin a tier, or use AI assist. |
| Presets look identical | The hardware is the bottleneck. The card flags line explains why. |
| A game you own is missing | Add its folder under **Settings → Installed games → extra folders**, then **Re-detect installs**. |
| Card says `no settings file` | The menu is in a format or location GSO doesn't read. Add the switches to `games.json` if you want presets. |
| `GSO.exe` opens slowly | One-file builds unpack on first run. Use `--onedir` for instant starts. |
| Antivirus flags the .exe | Common with unsigned PyInstaller builds. Sign it or ship the `--onedir` build. |

## Licenses

Inter and Space Grotesk are bundled under the SIL Open Font License (texts in `gso/resources/licenses/`). Game and setting names belong to their publishers and are used only to describe in-game menus.

*GSO by Qeo. Runs offline.*
