The rope, the slope and the sky. Everything that moves in the game is moved here.

The landscape has one scale, the altitude. Summits, altitude signs, trees and the track of the round so far each have their place on it in metres. The camera stays with him, so a better ride visibly goes further. Close up, 100 m are about 60% of a phone’s width.

`arrive(level, altitude, rides)` has the ride pick him up and takes him to his new altitude. `wait()` lets him get off there. The same scene fits every screen.

Give it a new layout with `fit()`: `g` is the height of the snow at the left edge, `gap` the distance from snow to rope. Rides scale with `gap`. `mx` and `ms` are the place and size of the person, and `whole` shows the whole mountain.
