# How the pictures are made

Every figure in [`art/`](../../art/) is a small 3D model, built and lit by the scripts in this folder. Nothing is bought or copied from anywhere.

| File | What it does |
| --- | --- |
| `kit.py` | Camera, sun, materials and the parts that rides are made of |
| `layers.py` | Turns outlines into stacks of layers |
| `hill.py` | The person, the five rides, trees, rocks, letters and the hill |
| `sprites.py` | Renders each figure alone, with a transparent background |
| `pack.py` | Cleans the renders, saves them as WebP in `art/` and writes their places into `rides.js` |
| `make.sh` | Runs all of it |

    FONT=SpecialGothicExpandedOne-Regular.ttf sh make.sh

It needs Python with `bpy` (Blender as a module), `numpy`, `scipy`, `scikit-image`, `shapely` and `Pillow`, and the font [Special Gothic Expanded One](https://fonts.google.com/specimen/Special+Gothic+Expanded+One) as a file.

## Rules for a new figure

- One unit is one pixel on a phone that is 390 px wide. The point (0, 0) is where the ride holds the rope, and the snow is 310 units below it.
- The camera looks down 16° and has no perspective, so a picture fits at every place on the slope.
- The sun always comes from the left, and every shadow falls to the right.
- A ride needs three pictures: with him, empty, and its shadow on the snow. The shadow is a picture of its own, because it stays on the ground while the ride swings.
- Snow, letters and signs are neutral white. Shadows are slate, never black.
- All pictures together stay under 1 MB.
