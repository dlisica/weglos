The rope, the slope and the sky. Everything that moves in the game is moved here.

The landscape has one scale, the altitude. Summits, altitude signs and trees each have their place on it in metres. The camera stays with him, so a better ride visibly goes further. Close up, 100 m are about 60% of a phone’s width.

`arrive(level, altitude)` has the ride pick him up and takes him to his new altitude. `wait()` lets him get off there. The same scene fits every screen.

Give it a new layout with `fit()`: `g` is the height of the snow at the left edge, `gap` the distance from snow to rope. Rides scale with `gap`: at 310 they have their full size. `mx` and `ms` are the place and size of the person, and `whole` shows the whole mountain. There `crown` is the size of the summits: keep it at least twice as big as `gap` / 310, or he looks like a giant.
