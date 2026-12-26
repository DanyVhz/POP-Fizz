# POP! FIZZ

### Built to burst.

A fictional soda brand turned into a website you can shake, crack open and spill. Pull the tab on a 3D can, build up the pressure, let it go, then pack a box of twelve.

[![Open the live experience](https://img.shields.io/badge/PULL_THE_TAB-OPEN_THE_EXPERIENCE-DAF525?style=for-the-badge&labelColor=111111)](https://danyvhz.github.io/POP-Fizz/)

[![Opening the can, switching flavors, releasing the pressure chamber and filling a 12-pack](docs/tour.gif)](https://danyvhz.github.io/POP-Fizz/)

<sub>Recorded from the real site. Concept, design and development by [Daniel Navarro](https://github.com/DanyVhz).</sub>

## The concept: one second of pressure

Everything comes from the moment a can opens: tension, crack, release. The layout behaves the same way. Letters squash while you hold, the headline snaps back when you let go, and each new flavor pushes the last one off the screen.

Four flavors, four palettes, one very loud wordmark:

🟢 **Acid Lime** &nbsp; 🟠 **Bitter Citrus** &nbsp; ⚫ **Carbon Black** &nbsp; 🩷 **Sour Tonic**

## Things to press, pull and shake

**1. Crack it open.** The visit starts on a sealed lid. Drag the tab, click it, scroll or press Enter. The can you open is the same one that lands in the hero.

**2. Squeeze the hero.** Hold and drag the can to charge it. Release, and the burst travels through the lettering.

**3. Release the fizz.** Scrolling carries the can through its product file and into the Pressure Chamber. Hold the button until the gauge peaks, then let go.

![Pressure Chamber at the moment of release, with rings bursting around the can](docs/chamber.jpg)

**4. Pick a flavor.** Look inside each one with a magnifying glass, or spin the cans in the archive.

| What's Inside? | Flavor Archive |
| --- | --- |
| ![Bitter Citrus tasting notes beside a macro image of blood orange](docs/inside.jpg) | ![Four cans in a row with Sour Tonic selected](docs/archive.jpg) |

**5. Pack twelve.** Mix the box can by can or let it fill itself. The cans drop into a 3D carton you can turn, and the pack goes into a demo cart that survives a reload.

![12-pack builder with a full carton holding all four flavors](docs/pack.jpg)

**It fits in your hand, too.**

<p>
  <img src="docs/mobile-1.jpg" width="32%" alt="Hero with the Acid Lime can on a phone">
  <img src="docs/mobile-2.jpg" width="32%" alt="Pressure Chamber on a phone">
  <img src="docs/mobile-3.jpg" width="32%" alt="12-pack builder on a phone">
</p>

## Under the lid

Plain HTML, CSS and JavaScript with Three.js, GSAP, ScrollTrigger and Lenis. The site itself has no framework and no build step.

- **A can made of code.** The body, lid and tab are generated in Three.js, with no model file to download. Custom shaders handle the metal, reflections and condensation. The carton reuses the same can geometry.
- **One can, one canvas, one move.** The opening, hero, product file and chamber share a single 3D can. The first shot is a different camera on it, not a video.
- **Springs instead of loops.** The can's position runs on spring physics that also drives the lettering, cables and bubbles. The simulation sleeps when everything comes to rest.
- **Fizz in a single draw call.** The spray, gas and foam of the opening are instanced particles, removed once the hero appears.
- **Synthesised sound.** The click, hiss and rumble come from the Web Audio API. There are no audio files.

## When the fizz has to calm down

- The can redraws only when its pose changes. If frames stay slow, resolution drops first, then the page switches to 2D.
- Without WebGL 2, or with data saving on, you get illustrated 2D cans. In that mode, about 2 MB of 3D code and label textures is never requested. Try it with [`?view=2d`](https://danyvhz.github.io/POP-Fizz/?view=2d).
- `prefers-reduced-motion` skips the opening and the physics. Every section stays usable.
- The opening can always be skipped, by button, Escape or [`?intro=0`](https://danyvhz.github.io/POP-Fizz/?intro=0).
- The hero can, chamber, archive and pack builder all work from the keyboard.

**Known gaps.** Performance hasn't been measured on physical phones and a manual screen-reader pass is pending. axe-core 4 reports no violations on the initial 3D page at 1366 and 390 px with reduced motion on; automated checks don't cover everything.

## Run it locally

```bash
git clone https://github.com/DanyVhz/POP-Fizz.git
```

Open `index.html` in a modern browser. That's it: no install, no server, and it works offline.

<details>
<summary>Run the browser test or edit the 3D model</summary>

Both need Node. The test drives the page by keyboard at 1366, 390 and 320 px, from the skip link to a full cart:

```bash
npm install --prefix model
npx --prefix model playwright install chromium
node verify.cjs
```

If Chromium is already installed, skip the second line and set `CHROMIUM_PATH` to its location.

After editing `model/can.js` or the label maps, rebuild the 3D bundle:

```bash
cd model
npm run build
```

</details>

<details>
<summary>Where things live</summary>

| File | Contents |
| --- | --- |
| `crack.js` | Opening shot |
| `motion.js` | Springs, bubbles and lettering |
| `grid.js`, `chamber.js` | Scroll sequence, Pressure Chamber and sound |
| `volume.js` | Links the 3D can to every interaction |
| `archive.js` | Tasting notes and Flavor Archive |
| `burst.js` | Campaign and 12-pack builder |
| `app.js`, `catalog.js`, `shop.js` | Flavors, cart and shop data |
| `model/` | Source for the can, fizz and carton |

</details>

More detail, in Spanish: [development notes](docs/DEVELOPMENT.md) and an earlier [self-audit](docs/Auditoria-POP.md).

## Credits and licences

Creative direction, design and development by [Daniel Navarro](https://github.com/DanyVhz), with AI-assisted development. The fruit macros and the two skate images in the campaign are AI-generated. The can images are renders of the project's own 3D model.

[Three.js](vendor/three-LICENSE.txt) and [Lenis](vendor/LICENSE) are MIT licensed. GSAP uses its [standard licence](https://gsap.com/standard-license). [Anybody](assets/anybody-OFL.txt), [Big Shoulders Display](assets/big-shoulders-display-OFL.txt), [IBM Plex Mono](assets/ibmplexmono-OFL.txt) and [Space Grotesk](assets/space-grotesk-OFL.txt) use the SIL Open Font License. The project's own code and artwork don't carry an open-source licence.

POP! Fizz is an independent concept project. The brand and products are fictional, and the cart takes no orders or payments.
