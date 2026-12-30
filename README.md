# Apex Fold · 02

[Compact ottoman](https://techmore.github.io/apex-fold/) · [Standard assembly](https://techmore.github.io/apex-fold/#standard) · [Build kit](Apex-02.zip) · [Printable workshop guide](guide.pdf) · [Retail list](shopping.csv)

The studio opens on the closed Short prototype. Press Play to unfold it, or select Exit to explore the standard assembly.

A 15-piece folding wheel frame with an optional sliding-seat module. The bare core frame measures 594 × 1000 × 715 mm upright and 594 × 1000 × 420 mm folded, excluding hardware. Remove equipment first. Two pivot bolts stay installed. Four additional bolts lock the frame in either position. Read the guide before building.

Select Costs for editable US retail estimates, Parts for individual profiles, and Guide for the hole key. Fit for device bolts, G923 drill templates and the seat slider check. Use Fold to preview storage. The HTML also works offline with WebGL 2.

## Short prototype

[Open the compact layout](https://techmore.github.io/apex-fold/#short) · [Download the short kit](Apex-Short.zip)

Select Short in storage before using Parts, Fit or the kit download. Check your slider against the 500 × 355 mm platform U. Read READ-FIRST.txt and Frame-sequence.txt before cutting. The full kit includes this same set under Prototype-short/. Use one layout throughout. The standard A and E patterns and K–M seat module do not apply to Short. This prototype has not been load tested.

## Curves and finish

Rails, uprights, decks and the seat shoulder have rounded corners in three repeated radii: 40, 60 and 110 mm. The arcs are in the single and nested DXF, SVG and STL files. They only remove material, so the envelope, holes, stock and nesting are unchanged. The 3 mm deck chamfers and small eased edges are hand or router work, described in the guide.

Pick a finish on the 3D view or in Costs: clear pine, walnut stain, olive and pine, or bone and pine. Costs lists the extra materials separately from the frame and seat. Edge banding and bolt caps are optional. Untick Home setting for a plain background. Colors, grain, the seat and the room are illustrative.

## Seat module

A plywood base bolts to the driver end and carries a commercial seat on dual-locking sliders. It adds eight wooden pieces, including two ledge extensions that bring the pedals closer. The bare frame becomes 594 × 1560 × 715 mm. Files are in `Seat-module/` in the build kit.

- **Drive:** retractable casters up, frame flat on the floor.
- **Transport:** casters down, nobody aboard. The layout uses the POWERTEC 17000/17001 kit and its [published mounting heights](https://images.thdstatic.com/catalog/pdfImages/52/521dd5f9-91c3-4e49-901f-7d849c397878.pdf).
- **Fold:** the wheel frame folds as before with the seat base attached. The recliner does not fold. Remove eight bolts to separate the base.

Seat and caster holes are not in the cut files. Mark them from the parts you buy. The module has not been built, load tested or rated for an occupant.

## Ottoman storage

Select **Store as ottoman** to pack the whole rig. Play it, drag the slider or pick a stage. Every stage runs in both directions. **See inside** shows where each part goes. **Exit** restores your previous view.

- **Closed size:** about 710 × 1630 × 530 mm. The seat base stays bolted to the frame.
- **Inside:** wheel, pedals, compact folding seat, cables and hardware. Maximum sizes for each are in the Guide.
- **Seat:** a recliner does not fit. The bay takes a folded seat up to 460 × 510 × 275 mm including its adapter. Small folding seats are not approved here for sim brake loads.
- **Shell:** thin plywood sides, a 12 mm lid, 50 mm foam, fabric and piping. Two people lift it on and off. It needs its own floor space while you drive.

The shell is a cosmetic cover. Do not sit, stand or load it. Cut list, fabric layout, packing plan and instructions are in `Ottoman/` in the build kit. Costs lists the materials separately from the main totals. It has not been built or test packed.

`node storage-check.mjs` checks the animation for overlaps between simplified solid shapes. It excludes the shapes of real casters, plugs, clamps, straps and padding.

For recording, set `#storageProgress` (0–100) and dispatch an `input` event, or call `apexStorage.set(45)`. The second form draws that exact position before returning. Each stage covers 10 points.

## Short footprint prototype

An opt-in concept for a shorter stored size. Open **Store as ottoman**, then choose **Short · prototype**. The standard layout stays the default, with its own costs, video and cut files.

| Closed cover | Standard | Short prototype |
|---|---|---|
| Size, mm | 710 × 1630 × 530 | 690 × 1135 × 625 |
| Floor area | 1.16 m² | 0.78 m², 32% less |
| Volume | 0.61 m³ | 0.49 m³, 20% less |

- **How it shortens:** a narrower seat base slides 495 mm into the folded frame, between the pedal ledges. The compact seat stays on its sliders. Wheel, pedals, cables and seat all go inside.
- **Slide rest:** a fixed floor-level crosspiece, Y, holds up the front of the base during the slide. Without it, the estimated seat and base weight passes the front support C while the bolts are out. It fits on the existing base sheet.
- **New or changed parts:** seat base S, T, U, V and W, slide rest Y, two rail guides X, four extra holes in each A rail, and larger holes in E. K, L and M are not used.
- **Captive hardware:** four base bolts and four pedal deck knobs can stay on the rig. The rear caster sits between two bolts, and its maker gives no bracket width, so measure it before drilling. The four arm locks keep loose bolts, spacers and locknuts.
- **Cover:** two identical hinged halves and a separate lid. They fold flat for storage and stand on the floor, not on the rig. Finger notches at both ends let two people lift the lid. A dark, recessed 40 mm base keeps the fabric off the floor. The closed size is unchanged.

This has not been built, load tested or reviewed by an engineer. The base has four bolts instead of eight, and a narrower body. Do not sit on it before a qualified builder has checked and tested it. Files are in `Prototype-short/` in the build kit. Start with `READ-FIRST.txt`. Do not drill both base patterns in one rail.

`node short-check.mjs` checks 4,001 positions for overlaps, plus device limits, bolt alignment, balance of the sliding base, closed size and cutting layouts. The balance check uses estimated weights. It uses simplified solid shapes and does not check strength, tolerances or real hardware.

For recording, use `apexStorage.set(45, {layout: 'short', inside: false})`. Use `layout: 'standard'` to go back.

## Device fit

`Device-templates/` holds full-size drill patterns for the Logitech G923 wheel and pedals, redrawn from [Logitech's published templates](https://support.logi.com/hc/en-gb/articles/360051038494-Mounting-templates-for-the-G923-racing-wheel). Bolt guidance for Fanatec comes from [Fanatec](https://www.fanatec.com/eu/en/explorer/products/pedals/bolts-to-mount-csl-dd-gt-dd-pro-csl-pedals/) and clamp limits for the MOZA R5 from [MOZA](https://support.mozaracing.com/en/support/solutions/articles/70000668745-moza-r5-wheel-base-support). Neither gives a full hole pattern there, so no template is supplied. Fit guidance is not a load rating.

## Fabrication

Use measured 15 mm plywood and 38 mm square timber. Verify retail stock before cutting. The core sheet DXF covers the eleven plywood pieces. The seat module has its own 1220 × 1220 sheet. Four timber pieces are cut separately. Set up toolpaths and device mounts for your own equipment. STLs are 1:10 display parts.

This is an untested prototype inspired by the Mich Projects storage rig. No load rating or physical validation. The geometric sweep checks nominal wood envelopes and fastener edge margins only. The curves have not been strength tested. It excludes tolerances, fasteners, cables, devices, users and deflection.

## Development

Run `npm ci` and `node build.mjs` to rebuild index.html. Run `python3 sweep.py` to check the frame `node storage-check.mjs` to check storage and `node short-check.mjs` to check the short prototype. If you edit dimensions, update the independent test cases too. Use Download build kit and Print guide to regenerate the ZIP and PDF. The shopping CSV is included in the ZIP.

## Hand-cut corners

[Download the two-page corner guide](corners.pdf). The first page identifies each cut. Print page two at actual size and measure both reference bars before tracing. The same document is embedded in the offline viewer and full build kit. Select any panel in Parts to inspect its outline and through-hole coordinates.

When changing part geometry, run `node templates.mjs` with Chrome installed before `node build.mjs`. Both drawings and the 3D model use the same part definitions.

[Watch the 48-second packing demonstration](https://techmore.github.io/apex-fold/storage.mp4). The animation shows a compact folding seat and a decorative cover. The 400 × 400 mm adapter is a blank. Confirm mounting, load suitability and device clearances before fabrication. The built-in video player needs internet access when using the offline HTML.

## Compare the covers

Choose **Store as ottoman** and select a finish to inspect a packed build. **See inside** reveals the bays. **Unpack** reverses the animation. The flat cover removes the thick foam, piping and buttons. It uses the same CNC panels and about 50 mm less height. Neither cover supports a person.

[Flat shopping list](Flat-shopping.csv) · [Tufted shopping list](Tufted-shopping.csv). Both use the default olive wood finish and include only the compact seat. Edit prices in Costs to export your own totals. The guide includes an offcut plan for three sticks of 38 mm square timber.

[Preview the closed prototype](https://techmore.github.io/apex-fold/#short) · [51-second packing animation](https://techmore.github.io/apex-fold/short.mp4) · [Short flat shopping list](Short-Flat.csv) · [Short tufted shopping list](Short-Tufted.csv)

In **Fit**, choose the layout and open **Will my gear fit?** Enter the packed dimensions including padding. A passing size check only compares the bounding boxes. Verify the entire loading path and usable clearance in person. The short option appears in Storage only. Assembly and the original video describe the standard rig.

The prototype pedal deck has a 250 mm row pitch matching the 250 mm travel. The two positions share the middle pair of inserts. Use only the short E layout with this base. The short STL files are 1:10 display models only.
