The rope, the slope and the sky. Everything that moves in the game is moved here.

The landscape has one scale, the altitude. Summits, altitude signs and trees each have their place on it in metres. The camera stays with the rider, so a better ride visibly goes further. Close up, 100 m are about 60% of a phone’s width.

`arrive(level, altitude)` has the ride pick up the rider and takes them to their new altitude. `wait()` lets them get off there. `rider('g')` puts Gitti on the slope, and `pose()` turns the rider to the player. The same scene fits every screen.

Give it a new layout with `fit()`: `g` is the height of the snow at the left edge, `gap` the distance from snow to rope. Rides scale with `gap`: at 310 they have their full size. `mx` and `ms` are the place and size of the rider, and `whole` shows the whole mountain. There `crown` is the size of the summits: keep it at least twice as big as `gap` / 310, or the rider looks like a giant. `name` hangs the name in front of it, as on the start screen. `bare` leaves only sky and snow, for the choice of the rider.
