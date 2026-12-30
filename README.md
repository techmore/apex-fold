# Apex Fold · 02

[Open 3D studio](https://techmore.github.io/apex-fold/) · [Build kit](Apex-02.zip) · [Printable workshop guide](guide.pdf) · [Retail list](shopping.csv)

A 15-piece folding wheel frame with an optional sliding-seat module. The bare core frame measures 594 × 1000 × 715 mm upright and 594 × 1000 × 420 mm folded, excluding hardware. Remove equipment first. Two pivot bolts stay installed. Four additional bolts lock the frame in either position. Read the guide before building.

Select Costs for editable US retail estimates, Parts for individual profiles, and Guide for the hole key. Fit for device bolts, G923 drill templates and the seat slider check. Use Fold to preview storage. The HTML also works offline with WebGL 2.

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

## Device fit

`Device-templates/` holds full-size drill patterns for the Logitech G923 wheel and pedals, redrawn from [Logitech's published templates](https://support.logi.com/hc/en-gb/articles/360051038494-Mounting-templates-for-the-G923-racing-wheel). Bolt guidance for Fanatec comes from [Fanatec](https://www.fanatec.com/eu/en/explorer/products/pedals/bolts-to-mount-csl-dd-gt-dd-pro-csl-pedals/) and clamp limits for the MOZA R5 from [MOZA](https://support.mozaracing.com/en/support/solutions/articles/70000668745-moza-r5-wheel-base-support). Neither gives a full hole pattern there, so no template is supplied. Fit guidance is not a load rating.

## Fabrication

Use measured 15 mm plywood and 38 mm square timber. Verify retail stock before cutting. The core sheet DXF covers the eleven plywood pieces. The seat module has its own 1220 × 1220 sheet. Four timber pieces are cut separately. Set up toolpaths and device mounts for your own equipment. STLs are 1:10 display parts.

This is an untested prototype inspired by the Mich Projects storage rig. No load rating or physical validation. The geometric sweep checks nominal wood envelopes and fastener edge margins only. The curves have not been strength tested. It excludes tolerances, fasteners, cables, devices, users and deflection.

## Development

Run `npm ci` and `node build.mjs` to rebuild index.html. Run `python3 sweep.py` to check the frame and `node storage-check.mjs` to check storage. If you edit dimensions, update the independent test cases too. Use Download build kit and Print guide to regenerate the ZIP and PDF. The shopping CSV is included in the ZIP.

## Hand-cut corners

[Download the two-page corner guide](corners.pdf). The first page identifies each cut. Print page two at actual size and measure both reference bars before tracing. The same document is embedded in the offline viewer and full build kit. Select any panel in Parts to inspect its outline and through-hole coordinates.

When changing part geometry, run `node templates.mjs` with Chrome installed before `node build.mjs`. Both drawings and the 3D model use the same part definitions.

[Watch the 48-second packing demonstration](https://techmore.github.io/apex-fold/storage.mp4). The animation shows a compact folding seat and a decorative cover. The 400 × 400 mm adapter is a blank. Confirm mounting, load suitability and device clearances before fabrication. The built-in video player needs internet access when using the offline HTML.

## Compare the covers

Choose **Store as ottoman** and select a finish to inspect a packed build. **See inside** reveals the bays. **Unpack** reverses the animation. The flat cover removes the thick foam, piping and buttons. It uses the same CNC panels and about 50 mm less height. Neither cover supports a person.

[Flat shopping list](Flat-shopping.csv) · [Tufted shopping list](Tufted-shopping.csv). Both use the default olive wood finish and include only the compact seat. Edit prices in Costs to export your own totals. The guide includes an offcut plan for three sticks of 38 mm square timber.
