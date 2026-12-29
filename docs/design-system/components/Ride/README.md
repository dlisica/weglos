One set of pictures for each rarity level: with him, empty, and the shadow on the snow. The files are in `art/`, and `rides.js` knows where each one sits. In this design system they travel inside `bundle.js`.

`Weglos.ride(level)` returns the finished ride as SVG text, with its clamp and shadow. `Weglos.ride(level, false)` returns it empty, the way it comes to collect him and the way it leaves. `Weglos.scene(level, x0, x1)` adds the hill and the rope.

On foot and on the Schlepplift he stands on the snow. All the others hang free and swing, while their shadow stays on the ground.
