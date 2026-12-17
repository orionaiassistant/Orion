# Blueprint review — ID-02 (Arc Desk, aluminium) and ID-03 (Arc Desk Pro, carbon)

Sheets: `blueprints/ID-02-arc-desk-aluminium.png`, `blueprints/ID-03-arc-desk-pro-carbon.png`.
Positions are scaled from the drawings, using the 1600 mm width as the reference (about ±30 mm).

## Matches the spec on both sheets

- 1600 × 800 mm top, 38 mm thick; columns 650–1250 mm (ID-03 correctly states 600 mm of travel).
- Dual-motor telescoping columns, beveled front profile, under-desk structural chassis.
- 720 × 280 mm flush OLED deck at front centre; rear utility rail with USB-C PD; central Mag-Dock.
- ID-02's stack uses the aluminium chassis as a **unified heat sink** over a steel frame. That is the right thermal answer for the aluminium edition (design-review §2).
- ID-03 puts **RF-transparent cutout zones in the tabletop** around each pod. That fixes design-review §3.

## Fix before these go to anyone outside

| # | Sheet | Issue | Suggested fix |
|---|---|---|---|
| 1 | ID-03 | **Both pods are labelled 25 W.** The spec is 25 W (phone) + 15 W (watch / accessory). | Relabel the right pod 15 W, or decide that both are 25 W (that doubles the heat problem in §3 below). |
| 2 | ID-03 | **The left-pod callout points to the wrong place:** its leader ends at a small dashed square right of centre, not at the left pod. That square is not labelled. | Point the leader at the left pod; label or remove the square. |
| 3 | ID-03 | **The Pro's heat sink has nowhere to send heat.** The stack is "isolated" heat sink → "component separation void" → honeycomb carbon core. Honeycomb carbon is an excellent insulator, so the fins sit in a closed box. The 25 W pod makes ≈ 10 W of heat. | Open the void to the underside with vent slots under each pod, and/or run a copper or graphite thermal strap from each heat sink to the steel chassis. Show it on the section. |
| 4 | both | **The Mag-Dock is in different places on a "shared internal frame":** ≈ 340 mm from the rear edge on ID-02 (over the mid-depth crossbar drawn dashed) vs. ≈ 210 mm on ID-03 (no structure drawn under it). The Arc Arm bolts into the crossbar, so both editions need the anchor in the same place, over steel. | Pick one position and draw the crossbar under it on both sheets. Mid-depth (ID-02) saves a rear crossbar, but puts the monitor's base ≈ 460 mm from your eyes before arm reach; rear (≈ 60–100 mm) needs the rear crossbar from design-review §4 and gives a cleaner desk. |
| 5 | both | **The stack sections show 2 coils (ID-02) and 3 coils (ID-03).** Qi2 uses **one coil plus a magnet ring** per pod; the magnets do the alignment. Multi-coil arrays are an older approach for non-magnetic free placement. | Draw one coil and one magnet ring per pod. If the extra coils mean "one per pod", draw the section for a single pod. |
| 6 | ID-03 | **New: front OLED status bar** on the front edge. It isn't in the description. It's a strong luxury detail, but forearms rest on that edge. | Make it display-only (no touch), or touch with strong palm rejection. Add it to the spec and to Arc OS. |
| 7 | both | Each pod has a small oval below the charging circle, and it is unlabelled. | If it's meant as an Apple Watch puck, label it: that solves design-review §1 (Apple Watch doesn't charge on Qi2). If it's an indicator LED, label that. |

## Small differences between the sheets (pick one)

- Deck gap from the front edge: ≈ 85 mm (ID-02) vs ≈ 65 mm (ID-03).
- Pod positions: ID-02 has the pods beside the deck, centred ≈ 275 mm from each side edge. ID-03 has them further back, toward the rail.
- Feet: "powder-coated steel base feet" (ID-02) vs "levelling glides, 750 mm foot" (ID-03). Both can have levelling glides; the 750 mm foot width can apply to both.

## What follows in the repo

- `arc-desk-layout.svg` already uses pods ≈ 250 mm from the edges, close to ID-02's ≈ 275 mm. Once you pick the Mag-Dock position (#4), I'll update the drawing to match.
- Arc OS needs a screen for the front status bar (#6) if it stays.
