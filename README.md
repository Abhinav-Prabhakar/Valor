<div align="center">

# Valor · The Journey

**A single-screen, gamified life dashboard — forged from stone, walnut, brass and parchment.**

[![Live Site](https://img.shields.io/badge/▶_LIVE-THE_JOURNEY-c1121f?style=for-the-badge&labelColor=2a170b&logoColor=ffd98a)](https://abhinav-prabhakar.github.io/Valor/)
![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-zero_deps-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)
![Local Storage](https://img.shields.io/badge/Saves-localStorage-6d4aff?style=for-the-badge&logo=databricks&logoColor=white)
![No Build Step](https://img.shields.io/badge/Build-none-2ea44f?style=for-the-badge&logo=esbuild&logoColor=white)
![Single Screen](https://img.shields.io/badge/UI-one_screen,_no_scroll-ffbe3d?style=for-the-badge)

[**Open the gate →**](https://abhinav-prabhakar.github.io/Valor/) &nbsp;·&nbsp; 8 disciplines &nbsp;·&nbsp; 1 journey &nbsp;·&nbsp; everything saved in your browser

<img src="assets/screenshots/hero.webp" alt="Valor — The Journey dashboard" width="880">

</div>

---

<table>
<tr>
<td width="50%"><img src="assets/screenshots/tooltip.webp" alt="Hover tooltip on any gauge"></td>
<td width="50%"><img src="assets/screenshots/log-progress.webp" alt="Log progress popover"></td>
</tr>
<tr>
<td align="center"><sub><b>Parchment tooltips</b> — hover or focus any gauge, trophy, relic, gem or seal</sub></td>
<td align="center"><sub><b>Log a deed</b> — the notched <code>+</code> opens an inline popover; no modals, no tabs</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/screenshots/journey-60.webp" alt="The journey at 60 percent"></td>
<td width="50%"><img src="assets/screenshots/trophy.webp" alt="Unlocking the Halfway Hero trophy"></td>
</tr>
<tr>
<td align="center"><sub><b>The path advances</b> — milestones ignite as your overall progress passes them</sub></td>
<td align="center"><sub><b>Trophies, relics &amp; gems</b> — unlocked by the deeds you log</sub></td>
</tr>
</table>

## What's inside

- **Eight disciplines** — MIND, BODY, LEARN, CREATE, HONOR, VITAL, SPIRIT, VALOR — each with an emblem, a running value and a target. Flip each one **ACTIVE / DORMANT** yourself; Valor never nags or schedules.
- **Storybook gauges** — brass arc gauges on the walnut plaques, glass vials on the compact plaques. No horizontal progress bars anywhere.
- **Octagonal radar** — an amber chart driven live by all eight disciplines, with rune-rimmed emblem vertices that glow when a discipline is active today.
- **The Journey** — an illustrated panorama with a glowing sunlit gate, a brass path, six milestone markers that change state when passed, and a faceted diamond that walks toward the gate.
- **Trophy shelf & relic cabinet** — five trophies, six relics and six gem tokens that unlock as you log; a wax-seal badge keeps count of every deed.
- **Streak chain** — consecutive days with at least one active discipline or logged deed.
- **Parchment notes** — whatever you want to remember about today.
- **Auto-saved** — categories, daily log, achievements and notes live in `localStorage`; overall progress and streak are derived.

## Run it locally

```bash
python3 -m http.server 8080
# then open http://localhost:8080/
```

No build step, no packages, no network calls. Fonts and artwork ship with the site.

<div align="center">
<sub>Deployed from <code>docs/</code> on <code>main</code> · built with vanilla HTML, CSS &amp; JS</sub>
</div>
