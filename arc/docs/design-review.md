# Arc Desk — design review of the visual & industrial description

Reviewed against the description of 1600 × 800 mm, 38 mm top, 650–1250 mm legs,
720 × 280 mm OLED touch deck, 25 W + 15 W Qi2 pods, rear utility rail and Arc Arm.
Drawing: `arc-desk-layout.svg` (positions marked "proposed" are mine, not in the brief).

Numbers marked ≈ are first estimates for planning, to be replaced by Phase 1 measurements.

## Works as described

- **38 mm top has room for the pod stack.** Glass 2 + coil 3 + ferrite 0.6 + graphite 0.1 + pad 0.5 + heatsink 12 ≈ 18 mm, which leaves ≈ 20 mm for structure and an air path under the fins.
- **720 × 280 mm deck fits more than a keyboard.** A real keyboard at 19.05 mm pitch is 286 × 95 mm. The deck also holds a numpad (76 × 95), a 160 × 110 trackpad, a shortcut strip and two side wings. Arc OS is now laid out in millimetres to match.
- **650–1250 mm height range** covers seated and standing use for most adults. It is typical of dual-motor frames.

## Changes needed

### 1. The "watch" pod will not charge an Apple Watch
Apple Watch does not charge on Qi or Qi2. It needs Apple's own magnetic charging module, which is available to licensed manufacturers through Apple's MFi program. Pixel Watch also uses its own charger. Watches draw only a few watts, so 15 W is not the point of that pod.
**Options:** (a) pod R = Qi2 15 W for earbuds, a second phone and accessories, plus an MFi Apple Watch module set into the same glass; (b) rename pod R "accessory" and leave watches out at launch. (a) is the luxury answer, but it adds an MFi application to the timeline.

### 2. The 25 W pod needs ≈ 1.6× the heatsinking of the 15 W pod
At ≈ 72 % efficiency, 25 W out means ≈ 10 W of heat in the stack (15 W: ≈ 6 W). To hold the full 25 W at 24 °C ambient without tapering, the stack needs **Rθ ≈ 1.4 K/W** coil-to-air (15 W pod: ≈ 2.2 K/W). The `Dev` panel in Arc OS lets you try values.
With natural convection (h ≈ 7 W/m²K), 1.4 K/W needs ≈ 0.1 m² of effective surface, about **320 × 320 mm**. That is much larger than the pod itself.
- **Arc Desk (aluminium):** works if the pod heatsink is thermally bonded into the aluminium top / frame, as the brief intends ("frame doubles as a heat sink").
- **Arc Desk Pro (carbon):** carbon composite conducts heat poorly through its thickness (≈ 1 W/m·K vs ≈ 200 for aluminium), so the top cannot be the heatsink. Add a copper or graphite thermal strap from each pod heatsink to the steel crossbar or frame, or a finned aluminium plate under each pod.
- Otherwise, market it as "up to 25 W" and let Arc OS taper. The sim shows that a 2.2 K/W stack settles at ≈ 18 W.

### 3. Carbon fibre blocks and absorbs wireless charging; the RF windows belong in the top
Carbon fibre conducts electricity. Over a Qi coil it heats from eddy currents, detunes the coil and cuts efficiency. The brief puts "RF-transparent cutouts" on the legs. The cutouts that matter are **in the tabletop over each pod**:
- No carbon layer between coil and device.
- The window extends ≈ 20 mm beyond the coil / device footprint (dashed orange in the drawing).
- The same rule applies to any Bluetooth / Wi-Fi antenna in the deck controller.

### 4. Arc Arm needs a rear crossbar
Most dual-motor frames put their crossbar near mid-depth. The Arc Arm anchor sits at rear centre, so the Arc frame needs a **rear steel crossbar** under it (drawn). The load is real: an 8 kg monitor at 600 mm reach puts ≈ 47 N·m on the anchor. That moment should go into steel, not into the 38 mm top. A rear crossbar also reduces the wobble at standing height that most standing desks are criticised for.

### 5. Static-object rejection: the sides matter as much as top and bottom
The brief says top and bottom strips become shortcut bars. With a TKL keyboard (≈ 360 × 135 mm) centred on the deck, the strips are ≈ 66 mm deep, and there is also ≈ 174 mm free on **each side**. Arc OS now uses: top strip = shortcuts, bottom strip = live stats, the wider side = trackpad, the other side = media and focus.
Detection: capacitive touch largely ignores a plastic keyboard. Use magnets in the keyboard feet (an "Arc-ready feet" accessory kit) and hall sensors under the glass, plus a one-time "drag the outline to where your keyboard sits" calibration, which Arc OS remembers.

### 6. Pod electronics 15–20 cm from the coils need a Qi2 vendor design
Moving the board away from the coil lengthens the coil leads, which changes the tuning of a certified transmitter. Phase 1 can test this with a bought pad. For production, the long-lead layout must be the one certified. That needs a Qi2 transmitter chip vendor's reference design, which also unlocks real power stepping (Phase 1 can only switch pads on and off).

### 7. The 4K OLED deck is a custom part
720 × 280 mm is a 30.4" panel at 2.57 : 1. No off-the-shelf OLED with in-cell touch exists at that size and ratio, so it is a custom panel with minimum-order quantities. Get supplier quotes early: this one part may set the Pro's price and launch date.

## Impact on the Phase 1 build

- **Display:** the 12.3" bar screen (≈ 292 × 110 mm) cannot show the keyboard at true size. Use a **23.8" capacitive touch monitor laid flat** (≈ 527 × 296 mm). It shows the keyboard, numpad and trackpad at true size (`?pxmm=` in Arc OS). See the BOM.
- **Two pods:** one Qi2 25 W pad and one Qi2 15 W pad, each with its own load switch and thermistors.
- **New Phase 1 test:** 60 minutes at 25 W with a phone, measuring the Rθ you actually achieve. That number decides between "full 25 W" and "up to 25 W" marketing, and settles the Pro's thermal strap.
