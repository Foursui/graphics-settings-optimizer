<div align="center">

# Qeo

**Tools for gamers, built to run on your own machine.**

[Live site]([https://foursui.github.io/graphics-settings-optimizer/](https://qeotechnology.vercel.app/index.html)) · [Contact](mailto:contact.zerosui@gmail.com)

</div>

---

## About

Qeo is a small project making tools for gamers. This repository holds the public website: the project overview, the download and help pages for GSO (Graphics Settings Optimizer), and the browser tools that sit alongside it.

The site is plain HTML, CSS, and JavaScript. There is no build step and no backend.

> The live address above is for the GitHub Pages site. Update it if the account or repository name changes.

## Tools

| Tool | Folder | What it does |
|---|---|---|
| GSO | `gso/` | Reads your PC and suggests graphics presets for your installed games |
| Game Settings Glossary | `GSG/` | Plain-language explanations of common graphics settings |
| FOV Converter | `FOV/` | Converts field of view between horizontal and vertical values |
| Color Calibration Helper | `COLOR/` | Test patterns for brightness, contrast, and color balance |
| Mouse Polling Rate Test | `POLLING/` | Estimates how often the browser receives mouse movement |
| Audio Latency Notes | `AUDIO/` | Buffer-to-milliseconds calculator and latency reference |
| Crosshair Creator | `CROSSHAIR/` | Designs a crosshair on screen and copies its settings |
| Refresh Rate Latency | `REFRESH/` | Frame time at common refresh rates |
| Render Pixel Budget | `RENDER/` | Pixel count and ratio between resolutions and render scales |
| Key Rollover Tester | `KEYS/` | Shows which key presses the browser receives together |
| Frame Cap Calculator | `CAP/` | Suggests a frame cap that stays inside the VRR range |
| Keybind Conflict Finder | `KEYBIND/` | Finds duplicate and reserved keys in a pasted keybind list |
| Sensitivity Converter | `sensitivity/` | Converts mouse sensitivity between games |

## Project structure

```
docs/
├── index.html              Home page with the "Our tools" grid
├── assets/
│   ├── styles.css          Shared styles for every page
│   ├── favicon.png         Site icon
│   └── GSO.zip             GSO download (or link to the GitHub release)
├── gso/
│   ├── index.html          GSO overview and changelog
│   ├── download.html       Download page and antivirus notice
│   ├── troubleshooting.html
│   └── faq.html
└── <tool>/                 One folder per tool, each with an index.html
```

## Running locally

Open `docs/index.html` in a browser. For the most accurate results, serve the folder instead:

```bash
cd docs
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploying

### GitHub Pages

1. Go to **Settings → Pages**.
2. Set **Source** to *Deploy from a branch*.
3. Choose the `main` branch and the `/docs` folder.
4. Save. Changes appear a minute or two after each push.

### Vercel

Set the root directory to `docs` and leave the build command empty.

## Keeping things in sync

| When you change… | Also update… |
|---|---|
| GSO version | The changelog in `gso/index.html` and the version line in `gso/download.html` |
| A new GSO build | The download links, the SHA-256 hash, and the VirusTotal link in `gso/download.html` |
| A new tool | A card in the "Our tools" grid in `index.html`, and the header nav on the other pages if needed |
| Site address | The favicon link. Use the full URL only while testing; switch back to relative paths for any other domain |

## Adding a tool page

1. Create a folder in `docs/`, for example `docs/NEWTOOL/`, with an `index.html`.
2. Copy the `<head>`, header, and footer from `docs/gso/index.html`.
3. Link `../assets/styles.css`. Avoid adding a new stylesheet.
4. Add a card to the "Our tools" grid in `docs/index.html`.
5. Add the tool to the nav on the other pages if it should be easy to reach.

## Style rules

- **One stylesheet.** All colors live as tokens at the top of `assets/styles.css`. Light and dark themes both come from those tokens.
- **Shared theme.** The theme choice is saved under the `qeo-theme` key in localStorage, so it carries across Qeo pages.
- **Light motion.** Only opacity and transform are animated. No blur, no animated backgrounds, and no smooth scrolling.
- **Respect preferences.** All motion is disabled when the visitor has reduced motion turned on.
- **Readable.** Text and background pairs should meet WCAG AA contrast in both themes.

## Privacy

The pages make no network calls of their own, use no analytics, and store nothing except the theme choice. Fonts load from Google Fonts.

## Known limits

- The GSO download is unsigned, so some browsers and antivirus programs may warn about it. The download page explains this and links to the scan report.
- Estimates on the tool pages are labelled as estimates. Nothing on the site guarantees a result.

## Contact

**contact.zerosui@gmail.com**

---

<div align="center">

Qeo · 2026

</div>
