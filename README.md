# Apex Fold · 02

[Open 3D studio](https://techmore.github.io/apex-fold/) · [Build kit](Apex-02.zip) · [Printable workshop guide](guide.pdf) · [Retail list](shopping.csv)

A 15-piece folding wheel stand for a separate stationary chair. The bare frame measures 594 × 1000 × 715 mm upright and 594 × 1000 × 420 mm folded, excluding hardware. Remove equipment first. Two pivot bolts stay installed. Four additional bolts lock the frame in either position. Read the guide before building.

Select Costs for editable US retail estimates, Parts for individual profiles, and Guide for the hole key. Use Fold to preview storage. The HTML also works offline with WebGL 2.

## Fabrication

Use measured 15 mm plywood and 38 mm square timber. Verify retail stock before cutting. The sheet DXF covers the eleven plywood pieces. Four timber pieces are cut separately. Set up toolpaths and device mounts for your own equipment. STLs are 1:10 display parts.

This is an untested prototype inspired by the Mich Projects storage rig. No load rating or physical validation. The geometric sweep checks nominal wood envelopes only. It excludes tolerances, fasteners, cables, devices, users and deflection.

## Development

Run `npm ci` and `node build.mjs` to rebuild index.html. Run `python3 sweep.py` to check the specified geometry. If you edit dimensions, update the independent test cases too. Use Download build kit and Print guide to regenerate the ZIP and PDF. The shopping CSV is included in the ZIP.
