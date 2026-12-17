"""Arc bridge: kiosk (WebSocket) <-> ESP32-S3 (UART, newline-delimited JSON).

    Chromium kiosk  --ws://localhost:8765-->  bridge.py  --/dev/ttyAMA0 @ 921600-->  ESP32-S3  --USB HID-->  host computer

Messages are documented in arc/docs/protocol.md. The bridge:
  * forwards input (k, m, b, w) and haptics (h) from the kiosk to the ESP32;
  * forwards thermal readings (th) and object events (obj) from the ESP32 to every kiosk;
  * runs the taper policy on each reading and switches the Qi2 transmitter (q).

Run:   pip install websockets pyserial
       python3 bridge.py --serial /dev/ttyAMA0
       python3 bridge.py --fake          # no ESP32: logs what it would send, fakes readings
"""
import argparse
import asyncio
import json
import logging
import random

import websockets

from thermal import TaperState, allowed_watts

log = logging.getLogger("arc.bridge")
FORWARD_TO_MCU = {"k", "m", "b", "w", "h"}


class Bridge:
    def __init__(self, fake: bool):
        self.fake = fake
        self.clients: set = set()
        self.writer = None
        self.taper = TaperState()
        self.qi_on = None

    # ---- MCU side ----
    async def open_serial(self, port: str, baud: int):
        import serial_asyncio_fast as serial_asyncio  # pip install pyserial-asyncio-fast
        reader, self.writer = await serial_asyncio.open_serial_connection(url=port, baudrate=baud)
        log.info("serial open %s @ %d", port, baud)
        asyncio.create_task(self.read_mcu(reader))

    def to_mcu(self, msg: dict):
        line = json.dumps(msg, separators=(",", ":")) + "\n"
        if self.writer:
            self.writer.write(line.encode())
        elif msg.get("t") != "m":
            log.debug("mcu <- %s", line.strip())

    async def read_mcu(self, reader):
        while True:
            raw = await reader.readline()
            try:
                msg = json.loads(raw)
            except ValueError:
                log.warning("bad line from mcu: %r", raw[:80])
                continue
            await self.on_mcu(msg)

    async def on_mcu(self, msg: dict):
        if msg.get("t") == "th":
            w = allowed_watts(msg["coil"], self.taper)
            on = w > 0
            if on != self.qi_on:
                self.qi_on = on
                self.to_mcu({"t": "q", "on": int(on)})
                log.info("qi2 %s at coil %.1f C", "on" if on else "PAUSED", msg["coil"])
            msg["w"] = w if msg.get("phone", 1) else 0
        await self.broadcast(msg)

    async def fake_mcu(self):
        coil = 30.0
        while True:
            coil += (0.35 if self.qi_on is not False else -0.6) + random.uniform(-0.05, 0.05)
            await self.on_mcu({"t": "th", "coil": round(coil, 2), "surf": round(24 + (coil - 24) * 0.55, 2), "amb": 24})
            await asyncio.sleep(0.5)

    # ---- kiosk side ----
    async def broadcast(self, msg: dict):
        data = json.dumps(msg)
        for ws in list(self.clients):
            try:
                await ws.send(data)
            except websockets.ConnectionClosed:
                self.clients.discard(ws)

    async def handle(self, ws):
        self.clients.add(ws)
        log.info("kiosk connected (%d)", len(self.clients))
        try:
            async for raw in ws:
                try:
                    msg = json.loads(raw)
                except ValueError:
                    continue
                if msg.get("t") in FORWARD_TO_MCU:
                    self.to_mcu(msg)
        finally:
            self.clients.discard(ws)
            # Safety: a kiosk that disappears must not leave keys or buttons held on the host.
            self.to_mcu({"t": "rel"})
            log.info("kiosk gone, released all keys")


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--serial", default="/dev/ttyAMA0")
    ap.add_argument("--baud", type=int, default=921600)
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--fake", action="store_true", help="no ESP32; simulate readings")
    ap.add_argument("-v", action="store_true")
    a = ap.parse_args()
    logging.basicConfig(level=logging.DEBUG if a.v else logging.INFO, format="%(asctime)s %(message)s")

    b = Bridge(a.fake)
    if a.fake:
        asyncio.create_task(b.fake_mcu())
    else:
        await b.open_serial(a.serial, a.baud)
    # Bind to localhost only: the deck must not accept keystrokes from the network.
    async with websockets.serve(b.handle, "127.0.0.1", a.port):
        log.info("ws://127.0.0.1:%d ready", a.port)
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())
