<div align="center">

# Valor · The Journey

**A single-screen, gamified life dashboard — forged from stone, walnut, brass and parchment.**

[![Live Site](https://img.shields.io/badge/▶_LIVE-THE_JOURNEY-c1121f?style=for-the-badge&labelColor=2a170b&logoColor=ffd98a)](https://abhinav-prabhakar.github.io/Valor/)
![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-zero_deps-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)
![Local Storage](https://img.shields.io/badge/Saves-localStorage-6d4aff?style=for-the-badge&logo=databricks&logoColor=white)
![No Build Step](https://img.shields.io/badge/Build-none-2ea44f?style=for-the-badge&logo=esbuild&logoColor=white)
![Single Screen](https://img.shields.io/badge/UI-one_screen,_no_scroll-ffbe3d?style=for-the-badge)
![Ceremonies](https://img.shields.io/badge/Ceremony-ember_burst_+_wax_stamp-c1121f?style=for-the-badge)
![Tale of Valor](https://img.shields.io/badge/Tale_of_Valor-PNG_share_card-4fd9cf?style=for-the-badge)
![Living Light](https://img.shields.io/badge/Living_Light-follows_your_hour-ff9a2e?style=for-the-badge)
![Shortcuts](https://img.shields.io/badge/Keys-1_to_8_+_N_+_arrows-6d4aff?style=for-the-badge)

[**Open the gate →**](https://abhinav-prabhakar.github.io/Valor/) &nbsp;·&nbsp; 8 disciplines &nbsp;·&nbsp; 1 journey &nbsp;·&nbsp; everything saved in your browser

<img src="assets/screenshots/hero.webp" alt="Valor — The Journey dashboard" width="880">

</div>

---

<table>
<tr>
<td width="50%"><img src="assets/screenshots/ceremony.webp" alt="Crossing The Skull Gate at 40% — ember burst, wax stamp and toast"></td>
<td width="50%"><img src="assets/screenshots/tooltip.webp" alt="Parchment tooltip with keyboard shortcut hints"></td>
</tr>
<tr>
<td align="center"><sub><b>Waypoints &amp; ceremonies</b> — cross a milestone and embers burst, the wax seal stamps, a bell rings if sound is on</sub></td>
<td align="center"><sub><b>Parchment tooltips</b> — hover or focus any gauge, milestone, trophy, relic, gem, seal or tool; shortcuts live inside</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/screenshots/log-progress.webp" alt="Log progress popover"></td>
<td width="50%"><img src="assets/screenshots/journey-60.webp" alt="The journey at 60 percent"></td>
</tr>
<tr>
<td align="center"><sub><b>Log a deed</b> — the notched <code>+</code> (or <kbd>N</kbd>) opens an inline popover; no modals, no tabs</sub></td>
<td align="center"><sub><b>The path advances</b> — milestones ignite as your overall progress passes them</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/screenshots/dawn.webp" alt="A New Day Dawns parchment scroll at midnight rollover"></td>
<td width="50%"><img src="assets/screenshots/trophy.webp" alt="Unlocking the Halfway Hero trophy"></td>
</tr>
<tr>
<td align="center"><sub><b>Midnight rollover</b> — a quiet parchment scroll seals yesterday and turns the ledger; all disciplines rest</sub></td>
<td align="center"><sub><b>Trophies, relics &amp; gems</b> — unlocked by the deeds you log</sub></td>
</tr>
</table>

<div align="center">
<img src="assets/screenshots/tale-of-valor.webp" alt="Tale of Valor share card — chapter, radar, seal count, streak, relics and trophies" width="360">
<br>
<sub><b>Tale of Valor</b> — one click forges this 1080×1350 PNG: chapter, radar, sealed deeds, streak, relics &amp; trophies</sub>
</div>

---

## What's inside

- **Eight disciplines** — MIND, BODY, LEARN, CREATE, HONOR, VITAL, SPIRIT, VALOR — each with an emblem, a running value and a target. Flip each one **ACTIVE / DORMANT** yourself; Valor never nags or schedules.
- **Storybook gauges** — brass arc gauges on the walnut plaques, glass vials on the compact plaques. No horizontal progress bars anywhere.
- **Octagonal radar** — an amber chart driven live by all eight disciplines, with rune-rimmed emblem vertices that glow when a discipline is active today.
- **The Journey** — an illustrated panorama with a glowing sunlit gate, a brass path, six milestone markers (10%, 25%, 40%, 55%, 70%, 86%) that ignite when passed, and a faceted diamond that walks toward the gate. Hover a milestone for its name, flavor and where you stand.
- **Unlock ceremonies** — crossing a waypoint sends embers up from the path, flares the marker, stamps the wax seal and shows a dark-gold toast with the milestone's name and flavor. Trophies, relics and gems chime too.
- **Sound — off by default** — a small horn toggle in the tray switches on synthesized WebAudio bells and chimes; nothing plays until you ask, and the choice is saved.
- **Tale of Valor** — the scroll button draws a 1080×1350 share card of your current chapter on a canvas and downloads it as a PNG.
- **Living light** — the panorama's brightness, the gate's halo, the vignette and the candle's glow follow your local time of day; every minute the scene shifts with it.
- **A new day dawns** — the ledger turns at local midnight (or when you return on a new day): a parchment scroll unfurls, yesterday's deeds are sealed, and ACTIVE toggles rest until you choose again.
- **Keyboard first** — <kbd>1</kbd>–<kbd>8</kbd> flip ACTIVE/DORMANT, <kbd>+</kbd> or <kbd>N</kbd> opens the log popover, arrow keys walk between plaques, <kbd>Esc</kbd> closes. Shortcut hints sit inside every tooltip.
- **Trophy shelf & relic cabinet** — five trophies, six relics and six gem tokens that unlock as you log; a wax-seal badge keeps count of every deed.
- **Streak chain** — consecutive days with at least one active discipline or logged deed.
- **Parchment notes** — whatever you want to remember about today.
- **Auto-saved** — categories, daily log, achievements, notes and the sound preference live in `localStorage`; overall progress and streak are derived.
- **Motion with manners** — `prefers-reduced-motion` skips the ember burst and calms every animation.

## Run it locally

```bash
python3 -m http.server 8080
# then open http://localhost:8080/
```

No build step, no packages, no network calls. Fonts and artwork ship with the site.

<div align="center">
<sub>Deployed from <code>docs/</code> on <code>main</code> · built with vanilla HTML, CSS &amp; JS</sub>
</div>
