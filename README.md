# HomePod LED Simulation

This project is a front-end simulation of the Apple HomePod top light surface.
It models a physical setup made from 19 RGB LEDs, a thick diffuser, and a dark
glass-like top panel.

The page is intentionally dependency-free. It runs directly from
`homepod-led-v8.html` with plain HTML, CSS, JavaScript, and Canvas 2D.

## Current Behavior

- The LED layout is a 19-point `1 + 6 + 12` hexagonal array.
- The visual diffuser is simulated with three stacked canvas layers.
- The default interactive state is `Interact`.
- Inside `Interact`, the default animation is `Pairing`.
- Clicking `Interact` triggers `Thinking`, then returns to the default Pairing animation.
- Long-pressing `Interact` triggers `Siri Listening`; releasing returns to Pairing.
- The standalone mode buttons remain available for previewing each animation directly.

## File Map

- `homepod-led-v8.html`
  - Page structure and script/style references.
  - No inline application logic.
- `styles/homepod-led.css`
  - Layout, button states, canvas stacking, blur filters, and visual shell.
- `scripts/namespace.js`
  - Creates the shared `window.HomePodLED` namespace.
- `scripts/math-utils.js`
  - Shared math helpers: `smoothstep`, `clamp01`, and value noise.
- `scripts/led-layout.js`
  - Generates the 19 LED positions from the current disc radius.
- `scripts/color-fields.js`
  - Defines each animation as a color-field function: `(x, y, t) -> [r, g, b, alpha]`.
- `scripts/renderer.js`
  - Draws the three canvas layers and maps color-field samples onto the LED array.
- `scripts/controls.js`
  - Handles mode buttons, raw LED/label toggles, and the `Interact` gesture state.
- `scripts/app.js`
  - Creates the renderer and controls, handles resize, and runs the animation loop.

## LED Model

LED positions are generated dynamically in `scripts/led-layout.js`.

- Center: 1 LED
- Inner ring: 6 LEDs at `0.27R`
- Outer ring: 12 LEDs at `0.55R`

The model intentionally keeps the hardware constraint that each LED can only
emit one RGB color at a time. The soft continuous surface comes from the
diffuser simulation, not from drawing a full-resolution procedural texture.

## Rendering Pipeline

The simulation uses three canvas layers:

| Layer | Canvas ID | CSS blur | Purpose |
| --- | --- | --- | --- |
| Field | `fieldLayer` | `75px` | Low-frequency color bleed through the diffuser |
| LED halo | `ledLayer` | `38px` | Local glow from each LED |
| Core | `coreLayer` | `20px` | Brighter LED center peaks |

All layers use screen-like additive blending through CSS `mix-blend-mode: screen`.

The renderer avoids hard low-brightness cutoffs because those caused visible
flicker in the Pairing comet animation when the comet tail crossed the 19
discrete LED sample points.

## Animation Modes

### Interact

`Interact` is a gesture state, not a single visual mode.

- Default: Pairing animation
- Click: Thinking animation, then return to Pairing
- Long press: Siri Listening animation while held, then return to Pairing

### Siri Listening

Colorful Siri-like blobs drift through a swirl/noise color field. The LED array
samples this field, then the diffuser layers merge the colors visually.

### Thinking

White breathing animation. This is used as the short-click feedback inside
`Interact`.

### Speaking

Uses the same colorful flow family as Siri Listening, but faster and brighter.

### Pairing

White comet-like ring animation. It uses a wider head, long nonlinear tail, and
a faint ring floor to avoid flicker from sparse LED sampling.

### White Playback

Slow white beat/breathing animation, intended to feel like music playback rather
than a static white glow.

### Resetting

Red ring sweep animation.

## Important Tuning Notes

- If the Pairing animation flickers, keep the comet head wide and the tail long.
- Avoid hard brightness thresholds in the renderer; they can cut off comet tails.
- If colors become white, reduce per-layer alpha or reduce color blob radius.
- If LED dots are too visible, increase CSS blur or physical diffuser distance.
- White animations overexpose easily because all RGB channels are active.

## Physical Demo Notes

A physical prototype is feasible with:

- 19 addressable RGB LEDs such as WS2812B or SK6812
- ESP32 or similar microcontroller
- 15-35 mm spacing between LEDs and the first diffuser layer
- Milky acrylic or frosted polycarbonate as the first diffuser
- Smoked/dark translucent acrylic as the top glass-like layer

The same color-field approach can be ported to firmware by evaluating each LED
position once per frame and writing the resulting RGB value to the LED strip.
