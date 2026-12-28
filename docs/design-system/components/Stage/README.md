The rope, the slope and the sky. Everything that moves in the game is moved here.

`arrive(level, altitude, n)` has the ride pick up the person and takes both to the next pylon. `wait(n)` lets him get off there and wait for question n. Positions along the rope are shares of the width, so the same scene fits every screen.

Give it a new layout with `fit()`: `g` is the height of the snow at the left edge, `gap` the distance from snow to rope. Rides scale with `gap`. `mx` and `ms` are the place and size of the person.
