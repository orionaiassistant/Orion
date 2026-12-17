# Arc — Phase 1 BOM (tabletop proof of concept)

Goal of Phase 1: prove four things on a desk slab before any frame or shell spend:

1. The flush touch deck types and tracks well enough to use for a full day.
2. Haptics make glass keys feel like keys.
3. The passive stack holds a phone at Qi2 15 W without the surface getting uncomfortable.
4. A physical keyboard placed on the deck is detected and the edges become shortcut bars.

Prices are typical US street prices for single units. Check them before you order; they move.

## A. Compute and I/O

| # | Part | Qty | Est. each | Notes |
|---|---|---|---|---|
| A1 | Raspberry Pi 5, 8 GB | 1 | $80 | Runs Arc OS in Chromium kiosk + `bridge.py`. 4 GB works; 8 GB leaves headroom. |
| A2 | Pi 5 27 W USB-C PSU (official) | 1 | $12 | The Pi browns out on weaker supplies when the display is on. |
| A3 | Pi 5 Active Cooler | 1 | $5 | |
| A4 | microSD 64 GB (A2) or NVMe HAT + 256 GB SSD | 1 | $12 / $45 | NVMe boots Chromium much faster; worth it for demos. |
| A5 | ESP32-S3-DevKitC-1 (N16R8) | 2 | $15 | Native USB HID to the host. Buy two: one will die on the bench. |
| A6 | Jumper wires, Dupont kit, perfboard | 1 | $15 | |

## B. Display and touch

| # | Part | Qty | Est. each | Notes |
|---|---|---|---|---|
| B1 | Bar touchscreen, 12.3"–14", 1920×720 or 1920×550, capacitive, HDMI + USB touch | 1 | $110–$190 | Search "12.3 inch 1920x720 capacitive touch HDMI". Pick one with **10-point** touch and a **glass** cover lens. Check it works with Linux as a USB HID touch device (most do). |
| B2 | Micro-HDMI to HDMI cable (short, right-angle) | 1 | $8 | Pi 5 has micro-HDMI. |

> The production spec is a flush 4K OLED. No affordable off-the-shelf OLED bar panel with in-cell touch exists at this size, so Phase 1 uses an IPS bar panel. The UI and input logic carry over unchanged.

## C. Haptics

| # | Part | Qty | Est. each | Notes |
|---|---|---|---|---|
| C1 | DRV2605L haptic driver breakout (e.g. Adafruit 2305) | 4 | $8 | One per LRA zone. |
| C2 | TCA9548A I²C multiplexer breakout | 1 | $7 | **Required.** Every DRV2605L has the same fixed address (0x5A); the mux gives each its own channel. |
| C3 | LRA, 10 mm coin or 0832-type, ~170–235 Hz | 6 | $2–$5 | 4 installed + 2 spares. Bond them to the **underside of the cover glass**, not to the wood: the wood eats the vibration. |
| C4 | VHB tape / UV glue for LRAs | 1 | $8 | |

## D. Qi2 charging + passive thermal stack

| # | Part | Qty | Est. each | Notes |
|---|---|---|---|---|
| D1 | Qi2-certified 15 W charging pad (disassemble for the coil + board) | 1 | $25–$45 | Building a certified Qi2 transmitter from scratch is not realistic in Phase 1. Buy a certified pad and move its coil into your stack, with its board 15–20 cm away on short leads. Keep the leads short and twisted; the coil is tuned with them. |
| D2 | USB-C PD power supply, 30 W+ | 1 | $20 | Whatever D1's pad needs to deliver 15 W. |
| D3 | Load switch / logic MOSFET module on D1's input | 1 | $6 | ESP32 GPIO turns Qi2 on and off. This is the only power control you have with an off-the-shelf pad (see "Known limits" below). |
| D4 | Ferrite sheet, ~60×60 mm | 2 | $8 | Most pads include one; spares for testing thicknesses. |
| D5 | Pyrolytic graphite sheet (PGS), ~100×100 mm, 25–70 µm | 2 | $15–$30 | Spreads coil heat sideways into the heatsink. |
| D6 | Aluminium heatsink plate, ~100×100 mm, finned or flat 5 mm | 1 | $15 | Phase 3 replaces it with the CNC part. |
| D7 | Thermal pads, 0.5–1 mm, assorted | 1 | $12 | |
| D8 | 10 kΩ NTC thermistors, B=3950, glass bead | 10 | $0.50 | Coil, surface, ambient + spares. Pair each with a 10 kΩ 1% resistor. |
| D9 | INA219 current/voltage sensor breakout | 1 | $8 | Measures real watts into the pad. Optional but it turns guesses into data. |
| D10 | K-type thermocouple + cheap meter | 1 | $20 | Independent reference to check the NTCs. |

## E. Static-object detection

| # | Part | Qty | Est. each | Notes |
|---|---|---|---|---|
| E1 | Hall-effect switch (DRV5032 or similar), low power, digital | 4 | $1.50 | Under the glass where a keyboard's feet sit. |
| E2 | 6×2 mm neodymium disc magnets | 10 | $0.50 | Stick into the feet of your test mechanical keyboard. |

> Why hall sensors: capacitive touch largely **ignores** a plastic keyboard. It only sees conductive things (fingers, a metal case). So "rest a keyboard and the screen notices" mostly does not happen on its own. The kiosk also detects 3+ still contacts as a fallback, which catches metal-cased boards. Magnets + hall sensors is the reliable path, and in production it becomes "Arc-ready feet" for any keyboard.

## F. Slab and top

| # | Part | Qty | Est. each | Notes |
|---|---|---|---|---|
| F1 | 25 mm birch plywood or MDF, ~800×400 mm | 1 | $40–$70 | Plywood holds screws better; MDF routes cleaner. |
| F2 | Router + 6 mm and 12 mm straight bits (or a makerspace CNC slot) | 1 | $0–$80 | Pockets: display, coil stack, electronics bay, cable channel. |
| F3 | Matte (AG-etched) glass, 3 mm, cut to fit over the coil zone | 1 | $30–$60 | Local glass shop. The coil zone needs ≤ ~5 mm total top thickness to stay within Qi2 range. |
| F4 | Alcantara / microsuede sample, A4 | 1 | $20 | Alternative top for testing feel vs. heat. |
| F5 | Standoffs, M2.5/M3 screws, cable clips | 1 | $15 | |
| F6 | USB-C hub (data) for the host connection test | 1 | $20 | |

## Totals

| Build | Estimate |
|---|---|
| Minimum (no NVMe, cheaper panel, own tools) | **≈ $400** |
| Comfortable (NVMe, 14" panel, INA219, thermocouple, spares) | **≈ $600–$650** |

This lands inside your $300–$650 Phase 1 range, toward the top. The bar touchscreen and the Pi are about half of it.

## Known limits of Phase 1 (on purpose)

- **Qi2 power levels are on/off only.** A certified pad does not accept "give 9 W" commands. Arc OS's taper curve (15 W → 5 W → pause) is simulated in the kiosk and enforced as on/off with hysteresis by the bridge. True power stepping needs a Qi2 transmitter reference design with firmware access (from a Qi2 chip vendor), which belongs to Phase 3.
- **Not OLED, not 4K.** See B1.
- **No certification.** Nothing here is FCC/CE/Qi-certified as assembled. Moving a certified coil changes its tuning; treat the build as a bench prototype only.

## Order of assembly

1. Pi 5 + touchscreen + kiosk (`arc/os/index.html`), no hardware. Confirm touch works in Chromium.
2. ESP32-S3 flashed, plugged into a laptop: confirm it shows up as "Arc Deck" keyboard + mouse.
3. UART Pi ↔ ESP32, run `bridge.py`, type on the glass into the laptop.
4. Haptics: mux + one DRV2605L + one LRA, then all four.
5. Qi2 stack on the bench (not in wood yet): log coil/surface temps for 60 min at 15 W with a phone. This tells you if the heatsink is big enough before you route anything.
6. Route the slab, install everything, repeat the 60-minute test with the top on.
