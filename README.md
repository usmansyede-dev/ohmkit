# Ohmkit

Electronics calculators for students and hobbyists. Each calculator has its own page, updates as you type, and draws a circuit diagram that changes with your values.

There is no backend: everything runs in the browser.

**Live:** _add your Vercel link here_

![Home page](docs/screenshots/home.png)

| | |
|---|---|
| ![Resistor colour code, dark mode](docs/screenshots/resistor-color-code.png) | ![555 timer with waveform, dark mode](docs/screenshots/555-timer.png) |
| ![LED resistor calculator](docs/screenshots/led-resistor.png) | ![Voltage divider on mobile](docs/screenshots/mobile-voltage-divider.png) |

## Calculators

| Page | What it does |
|---|---|
| Ohm's law | Enter any two of V, I, R, P and get the other two, with the formula used |
| Resistor colour code | 4, 5 and 6 band. Bands → value, tolerance and tempco, or value → bands. Live SVG resistor |
| Voltage divider | Vout from Vin, R1, R2, or solve for R2 (with nearest E12/E24 value) |
| LED resistor | Resistor value, next standard E12/E24 value up, and the power rating needed |
| Series & parallel | Any number of resistors; the diagram redraws as you add them |
| RC time constant | τ = RC, charging curve from 1τ to 5τ, cutoff frequency |
| 555 timer | Astable frequency, duty cycle, high/low time, output and capacitor waveform |
| Unit converter | p, n, µ, m, k, M, G prefixes for Ω, F, V, A; dB ↔ ratio |
| Formulas | Every formula used, grouped by topic |

## Features

- **Engineering notation everywhere.** Inputs accept `4.7k`, `4k7`, `220`, `10u`, `10µF`, `100n`, `1M`, `1e-6`. Each input shows what it understood (`= 4.7 kΩ`), so an `m`/`M` mix-up is obvious, and it explains bad input clearly.
- **Consistent output.** Results are always formatted the same way (`4.7 kΩ`, `22 µF`, `28.85 Hz`).
- **Shareable links.** Inputs are saved in the URL query string, e.g. `/led-resistor?vs=9&i=15m`.
- **Copy result** and **copy link** buttons on every calculator.
- **Recently used** calculators on the home page, saved in `localStorage`.
- **Light and dark mode.** It follows the system setting until you choose, with no flash of the wrong theme on load.
- **Hand-drawn SVG schematics** that update live, plus **Recharts** for the RC curve and 555 waveform.
- Fully responsive: inputs on the left and results on the right on desktop, stacked on mobile.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router), TypeScript, Tailwind CSS v4
- [Recharts](https://recharts.org) for charts, [lucide-react](https://lucide.dev) for icons
- [Vitest](https://vitest.dev) for the maths tests
- Deployed on [Vercel](https://vercel.com). Every page is prerendered as static HTML.

## Project structure

```
app/                    One folder per page
  led-resistor/
    page.tsx            Server component: page title and SEO metadata
    LedResistorCalculator.tsx   Client component: inputs, state, results
lib/
  calc/                 All the maths, one file per calculator, no React
    ledResistor.ts
    ledResistor.test.ts Textbook answers checked with Vitest
  units/engineering.ts  Parses "4.7k" and formats 4700 → "4.7 kΩ"
  calculators.ts        The list of calculators (home grid, search, recent)
  formulas.ts           Data for the formula reference page
components/
  ValueInput.tsx        Input that understands engineering notation
  ResultCard.tsx        Shows results the same way on every page
  FormulaBox.tsx        The formula, and the same formula with your numbers
  CalculatorLayout.tsx  Two-column page shell + copy/share/reset buttons
  PresetButtons.tsx     Quick-fill buttons (LED colours, currents, examples)
  diagrams/             SVG schematic parts and one diagram per calculator
  charts/               Recharts components
hooks/
  useUrlState.ts        Keeps inputs in the URL query string
  useRecent.ts          Recently used calculators (localStorage)
  useTheme.ts           Light/dark mode
```

The maths in `lib/calc` has no UI code in it, so it can be tested on its own and reused.

## Run it locally

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Run the tests

```bash
npm test             # run once
npm run test:watch   # re-run on save
```

Every calculation is tested against known answers, for example:

- LED: 5 V supply, 1.7 V red LED, 10 mA → **330 Ω**
- 555 astable: R1 = 1 kΩ, R2 = 2 kΩ, C = 10 µF → **28.85 Hz, 60% duty cycle**
- RC: 10 kΩ × 100 µF → **τ = 1 s**; 63.2%, 86.5%, 95.0%, 98.2%, 99.3% at 1τ to 5τ
- Divider: 5 V → 3.3 V with R1 = 10 kΩ needs **R2 ≈ 19.41 kΩ**
- Colour code: yellow, violet, red, gold → **4.7 kΩ ±5%**

## Other scripts

```bash
npm run build   # production build
npm start       # serve the production build
npm run lint    # ESLint
```

## Disclaimer

Ohmkit is for learning and prototyping. Check critical values against component datasheets.
