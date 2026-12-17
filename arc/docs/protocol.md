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
| `q` | `on` | Bridge only: switch the Qi2 transmitter (from the taper policy). |
| `rel` | — | Release every key and button. The bridge sends it when a kiosk disconnects. |

## ESP32 → bridge → kiosk

| `t` | Fields | Meaning |
|---|---|---|
| `th` | `coil`, `surf`, `amb` °C, `trip` 1 if the firmware hard cutoff is active; bridge adds `w` | Thermal reading, every 500 ms. |
| `obj` | `on` | Hall sensor: a static object (keyboard) is on, or off, the deck. |

## Thermal layers

| Layer | Where | Numbers |
|---|---|---|
| Taper | Kiosk (display) + `bridge/thermal.py` (control) | 15 W ≤ 38 °C → linear to 5 W at 44 °C → pause at 47 °C → resume ≤ 41 °C |
| Hard cutoff | ESP32 firmware | Off at 50 °C or a missing coil sensor; latched until ≤ 40 °C |

Keep `POLICY` in `os/index.html` and the constants in `bridge/thermal.py` identical.
