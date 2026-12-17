# Arc Deck wire protocol (v1)

One JSON object per line. The same messages run over both links:

- Kiosk ↔ bridge: WebSocket `ws://127.0.0.1:8765` (localhost only).
- Bridge ↔ ESP32-S3: UART 921600 8N1, newline-terminated.

## Kiosk/bridge → ESP32

| `t` | Fields | Meaning |
|---|---|---|
| `k` | `h` HID usage ID, `d` 1 down / 0 up | Key. Modifiers are 224–231. The ESP32 forwards with `pressRaw`/`releaseRaw`; no keymap lives on the device. |
| `m` | `dx`, `dy` (−127..127) | Relative mouse move. The kiosk sends at most one per frame. |
| `b` | `b` 1 left / 2 right / 3 middle, `d` | Mouse button. |
| `w` | `v` | Scroll wheel steps. |
| `h` | `z` zone 0–3, `e` DRV2605L effect ID | Haptic pulse on one LRA. |
| `cc` | `u` consumer-control usage (e.g. 0xCD play/pause, 0xE9 volume up) | Media key. |
| `q` | `pod` `"L"`/`"R"`, `on` | Bridge only: switch one pod's Qi2 transmitter (from the taper policy). |
| `rel` | — | Release every key and button. The bridge sends it when a kiosk disconnects. |

## ESP32 → bridge → kiosk

| `t` | Fields | Meaning |
|---|---|---|
| `th` | `amb`, `pods: { L: {coil, surf, trip}, R: {…} }` °C; `trip` 1 if that pod's firmware cutoff is active. The bridge adds `w` and `paused` to each pod. | Thermal reading, every 500 ms. |
| `obj` | `on` | Hall sensor: a static object (keyboard) is on, or off, the deck. |

## Thermal layers

| Layer | Where | Numbers |
|---|---|---|
| Taper | Kiosk (display) + `bridge/thermal.py` (control), per pod | Full power ≤ 38 °C → linear to the floor at 44 °C (L 25→8 W, R 15→5 W) → pause at 47 °C → resume ≤ 41 °C |
| Hard cutoff | ESP32 firmware, per pod | Off at 50 °C or a missing coil sensor; latched until ≤ 40 °C |

Keep `POLICY` / `pods` in `os/index.html` and `bridge/thermal.py` identical.
