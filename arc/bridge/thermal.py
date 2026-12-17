"""Arc thermal taper policy.

Keep these numbers identical to POLICY in arc/os/index.html.

Two layers of protection:
  1. This policy (on the Pi) tapers, then pauses, Qi2 output as the coil heats.
  2. The ESP32 firmware has an independent hard cutoff (HARD_CUTOFF_C) that
     works even if the Pi or this script crashes.

MVP note: an off-the-shelf certified Qi2 transmitter cannot be told "give 9 W".
In Phase 1 the bridge can only switch it on or off (load switch on its input),
so any allowed watts > 0 means "on". Real power levels need a Qi2 transmitter
reference design with firmware access (Phase 3).
"""
from dataclasses import dataclass

MAX_W = 15.0          # Qi2 MPP ceiling
MIN_W = 5.0           # floor before pausing
TAPER_START_C = 38.0  # coil temp where tapering starts
TAPER_END_C = 44.0    # coil temp where output reaches MIN_W
PAUSE_C = 47.0        # stop charging
RESUME_C = 41.0       # resume below this (hysteresis)


@dataclass
class TaperState:
    paused: bool = False


def allowed_watts(coil_c: float, state: TaperState) -> float:
    """Return the allowed Qi2 output for this coil temperature, and update state."""
    if state.paused:
        if coil_c <= RESUME_C:
            state.paused = False
            return MAX_W
        return 0.0
    if coil_c >= PAUSE_C:
        state.paused = True
        return 0.0
    if coil_c <= TAPER_START_C:
        return MAX_W
    f = min(1.0, (coil_c - TAPER_START_C) / (TAPER_END_C - TAPER_START_C))
    return MAX_W - f * (MAX_W - MIN_W)


if __name__ == "__main__":
    s = TaperState()
    for t in [30, 38, 40, 42, 44, 46, 47, 45, 42, 41, 39]:
        print(f"{t:>4} C -> {allowed_watts(t, s):5.1f} W  paused={s.paused}")
