"""Arc thermal taper policy, one instance per charging pod.

Keep these numbers identical to POLICY / pods in arc/os/index.html.

Pods (from the Arc Desk design):
  L: 25 W phone / earbuds (Qi2 25 W)
  R: 15 W watch / accessory (Qi2 15 W)

Two layers of protection:
  1. This policy (on the Pi) tapers, then pauses, each pod as its coil heats.
  2. The ESP32 firmware has an independent hard cutoff (HARD_CUTOFF_C) that
     works even if the Pi or this script crashes.

MVP note: an off-the-shelf certified Qi2 transmitter cannot be told "give 9 W".
In Phase 1 the bridge can only switch a pad on or off (load switch on its
input), so any allowed watts > 0 means "on". Real power levels need a Qi2
transmitter reference design with firmware access (Phase 3).
"""
from dataclasses import dataclass

TAPER_START_C = 38.0  # coil temp where tapering starts
TAPER_END_C = 44.0    # coil temp where output reaches min_w
PAUSE_C = 47.0        # stop charging
RESUME_C = 41.0       # resume below this (hysteresis)


@dataclass
class Pod:
    name: str
    max_w: float
    min_w: float
    paused: bool = False

    def allowed_watts(self, coil_c: float) -> float:
        """Allowed output for this coil temperature; updates the paused state."""
        if self.paused:
            if coil_c <= RESUME_C:
                self.paused = False
                return self.max_w
            return 0.0
        if coil_c >= PAUSE_C:
            self.paused = True
            return 0.0
        if coil_c <= TAPER_START_C:
            return self.max_w
        f = min(1.0, (coil_c - TAPER_START_C) / (TAPER_END_C - TAPER_START_C))
        return self.max_w - f * (self.max_w - self.min_w)


def make_pods() -> dict:
    return {"L": Pod("L", max_w=25.0, min_w=8.0), "R": Pod("R", max_w=15.0, min_w=5.0)}


if __name__ == "__main__":
    pods = make_pods()
    for t in [30, 38, 40, 42, 44, 46, 47, 45, 42, 41, 39]:
        print(f"{t:>4} C  " + "  ".join(f"{p.name}: {p.allowed_watts(t):5.1f} W{' (paused)' if p.paused else ''}" for p in pods.values()))
