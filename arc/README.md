# Arc — hardware + Arc OS

Phase 1 (tabletop proof of concept) and Phase 2 (Arc OS kiosk + HID/thermal logic) for the Arc Deck.
This folder is separate from Orion; nothing here is deployed by Orion's Worker.

```
arc/
  os/index.html                     Arc OS deck UI (kiosk). One file, no dependencies.
  bridge/bridge.py                  Pi: kiosk WebSocket <-> ESP32 UART, runs the thermal taper
  bridge/thermal.py                 Taper policy (single source of truth on the hardware side)
  firmware/arc_deck_s3/*.ino        ESP32-S3: USB keyboard+mouse, haptics, thermistors, hard cutoff, hall sensor
  docs/arc-desk-layout.svg          Top view of the 1600 × 800 desk + pod stack section (draw_layout.py makes it)
  docs/design-review.md             What the industrial design description implies; 7 changes
  docs/blueprint-review.md          Review of blueprints ID-02 (aluminium) and ID-03 (Pro); sheets in docs/blueprints/
  docs/phase1-bom.md                Phase 1 shopping list
  docs/protocol.md                  Message format between the three parts
```

## Try the UI now (no hardware)

Open `arc/os/index.html` in any browser (Chrome is best; touch screens work). It runs simulated.
The page draws the 720 × 280 mm deck in millimetres: keys are a true 19.05 mm pitch. Add `?pxmm=<pixels per mm>`
on a calibrated touch panel to see it at true size.

- Type on the glass keyboard or numpad; tap modifiers once to latch them.
- Trackpad: one finger moves, tap clicks, two-finger tap right-clicks, two-finger drag scrolls.
- **Dev** → **Place keyboard** (Full / TKL / 75% / 60%): the glass keys switch off; the strips above and below become
  shortcuts and live stats, and the wider side becomes the trackpad. Drag the outline; the layout follows and is remembered.
  On a real touchscreen, resting 3+ fingers still on the keys for 1.2 s does the same.
- **Dev** → pods: watch pod L (25 W) and pod R (15 W) heat, taper, pause at 47 °C and resume.
  Change ambient and each heatsink's Rθ to see how big the heatsinks have to be.

## Run with the bridge

```sh
cd arc/bridge
pip install -r requirements.txt
python3 bridge.py --fake              # no ESP32: fake readings, logs what it would send
# open arc/os/index.html: the status bar shows "Bridge" instead of "Sim"
```

## On the Pi 5

```sh
# 1. Enable the UART (raspi-config → Interface → Serial: login shell NO, hardware YES), reboot.
#    Wire Pi GPIO14 (TX) → ESP32 GPIO18, Pi GPIO15 (RX) ← ESP32 GPIO17, GND ↔ GND.
python3 arc/bridge/bridge.py --serial /dev/ttyAMA0 &
chromium-browser --kiosk --noerrdialogs --disable-pinch --overscroll-history-navigation=0 \
  file:///home/pi/arc/os/index.html
```

Flash `firmware/arc_deck_s3` from Arduino IDE (esp32 core ≥ 3.0, USB Mode: USB-OTG (TinyUSB);
libraries: ArduinoJson, Adafruit DRV2605). Plug the S3's **USB** port (not UART) into the host computer.

## Next steps

1. Order the Phase 1 BOM (`docs/phase1-bom.md`). Start with sections A + B: the UI is testable on the touch monitor within a day.
2. Bench-test the Qi2 stack for 60 minutes **before** routing the slab. That data decides the heatsink size.
3. Use the deck for real work for a week. Tune key size, haptic effects and trackpad gain in `os/index.html`.
4. Phase 3 prep: talk to a Qi2 transmitter chip vendor about a reference design. That is what makes real power stepping (not just on/off) possible.
