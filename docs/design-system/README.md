# weglos

weglos is a daily quiz in which rarer correct answers take you higher up the mountain. This document holds every colour, text style, component and animation used in the [playable POC](https://dlisica.github.io/weglos/).

## The idea: Am Seil

The whole screen is one rope, one slope and one colour, and everything on it is built from layers. One person travels through all of it, and your answer decides which ride picks him up.

- **One rope.** It climbs 1 in 3 on every screen and never changes direction. The name, the rides and the finished round all hang on it. In a round it begins at the wooden valley station „Tal“ and ends on the peak of the Großglockner, and the same red and black wheel turns it around at both ends.
- **One slope.** The snow is where the text stands. There are no cards and no boxes.
- **One colour.** The sky is a flat field, and each ride brings its own.
- **Layers.** Trees, rocks, snow and letters are stacks of thin sheets. The same idea returns in the interface: a button is a slab on two coloured sheets, and the clock is 30 slices.
- **One mountain.** Every place on the slope is a real altitude, from the valley to the Großglockner. The camera stays close to him, and one button shows the whole mountain.
- **One person.** He waits on the slope while you type. The ride takes him as far up as your answer is worth, where he gets off and waits again.

## Rides

The five rarity levels are five ways up. The rarer the answer, the better the ride.

| Level | Ride | Climb | Sky | First remark |
| --- | --- | --- | --- | --- |
| 1 | Zu Fuß | 100 m | `sun` | Da geht heute halb Österreich. |
| 2 | Schlepplift | 250 m | `pale` | Nicht hinsetzen. |
| 3 | Sessellift | 450 m | `rose` | Bügel zu. |
| 4 | Gondel | 650 m | `blue` | Sitzheizung gibt es keine. |
| 5 | Materialseilbahn | 900 m | `coral` | Eigentlich nur für Bier zugelassen. |
| – | Zeit ist um, or skipped | 0 m | `fog` | Der Lift ist ohne dich gefahren. |

### Speed bonus

Every second left on the clock adds 1 % to the climb of the ride, up to 25 %. The clock starts 3 seconds after the question appears. Until then nothing can be typed or sent. After that it never stops, also not during „Meinst du …?“. A Gondel with 15 seconds left brings 650 m plus 98 m. The bonus always stays smaller than the step to the next ride, so a rarer answer always wins.

The start screen only says that faster answers climb higher, without numbers. While they type, the bonus counts down under the answer line. After the answer, the metres show how much of them came from speed.

Levels 1 to 5 have three remarks each, so a round rarely repeats one. All of them are in `rides.js`.

## Colour

- **Skies** are calm and slightly dusty, one flat colour for each situation. `sky-red` is the start screen, `sky-ice` is every question, `sky-blue` is the result. The other skies belong to a ride. In the code they have the same names without `sky-`.
- **Layers** are the stronger versions of the same colours: `ochre`, `pale`, `rose`, `blue`, `vermilion`. They appear in thin edges, letters, icons and in what he wears. Never use one as a background.
- Text on a sky is `ink`. Only `sky-red` and `sky-blue` carry `snow` text.
- Text in the snow is always `ink`, also the answer you are typing. `alarm` is only for the last 10 seconds, the cursor and the skip button when it asks once more.
- The interface has no gradients, blurred shadows or outlines. Real shadows exist only in the pictures. There is one theme, and the game looks the same in light and dark mode.

## Type

One family with two voices, free on Google Fonts.

- **Special Gothic Expanded One** is loud and wide. It has one weight. Use it for metres, questions, official answers, buttons, altitude signs and the name. The metres are the largest thing on the screen, because they are the reward.
- **Special Gothic** is for everything you read in passing: remarks, labels, seconds, and the answer while it is being typed. Weights 400, 500 and 600.

Never set a whole paragraph in the wide one.

## Drawing

Every figure is a small 3D model made of layers and rounded parts, saved as a picture with a transparent background. All of them share one camera, which looks down 16° without perspective, and one sun from the left. So any figure fits at any place on the slope. Everything mechanical is nearly black (`rope`). The person always wears the same: yellow hat, green jacket, red rucksack, dark trousers, blue skis. Nobody else appears in the game.

Each ride hangs from the point (0, 0), with the snow 310 units below. A new ride needs three pictures (with him, empty, its shadow), one sky and three remarks. How the pictures are made is in [docs/art](https://github.com/dlisica/weglos/tree/main/docs/art).

## Layout

The game is made for phones first.

| | Phone and upright tablet | Landscape from 760px and phones held sideways |
| --- | --- | --- |
| Snow and text | Bottom, full width | Lower right |
| Person and ride | Centre. Right of the valley station before the first ride | Left third |
| View button | Top right, a white square | Bottom left, with words |
| Question number and altitude | Top left. The number always, the altitude while the scene is in view | Top left |

The text decides how much snow it needs, and the rope takes the rest. On touch screens there is a second layout for answering: as long as the keyboard is open, only the question number, „Weiß nicht“, the question, the answer line and the clock are on the screen, and everything else has scrolled away. „Meinst du …?“ and every notice stand right under the answer line, and nothing covers the question. When the keyboard closes, the scene comes back. Tablets with a real keyboard keep the scene. Under 360px of free height the same layout gets tighter. Tap targets are at least 48px high, and the layers under a button belong to it.

## Motion

| What | How long | How it moves |
| --- | --- | --- |
| New round | 1.7 s | He walks past the station „Tal“, and the loose end of the rope is drawn in |
| Pick-up | 1 s | The empty ride comes up the rope and brakes, he jumps on. The first one of a round comes out of the station. On foot he simply starts walking |
| Trip | 4.5 s, on foot 5 s | Trees, or rocks above 1,900 m, pass by. The road is as long as the metres won, and every trip takes the same time. So walking is slow and the Materialseilbahn is nine times as fast. The altitude counts along, and a flag goes up on every summit he passes |
| Sky | 0.8 s | The new colour is pulled in along with the ride |
| View button | 0.7 s | The view pulls back to the whole mountain, or closes in on him |
| Next question | 1.1 s | He gets off, and the empty ride leaves uphill |
| Missed or skipped question | 2.4 s | An empty bar passes. He jumps for it and misses |
| Answering on a phone | 0.65 s | The scene scrolls up and away, and comes back with the ride |
| Typing | – | Nothing in the picture moves |
| Wrong try | 0.34 s | He shakes his head, and the answer line shakes |
| Reading time | 3 s | The empty clock fills up slice by slice and the send button is pale. Then one slice goes out every second |
| Button | 0.08 s | It goes down 6px when pressed, and its two layers are pushed together |
| Walking | 12 pictures for two steps | The steps follow the ground, so his feet do not slide |
| Last 10 seconds | 0.26 s each | He jumps once a second |
| Touch | While touching | Whatever hangs on the rope can be pushed. He jumps when tapped |
| Result | 2.2 s | All seven rides come up one after the other |

Swinging is calculated like a pendulum, not played back. If a device asks for reduced motion, every change happens at once.

## Words

Write like a dry, friendly hut landlord: short, and never trying to be funny. The interface uses Austrian German and „du“, with no exclamation marks and no emoji. All texts are drafts until an Austrian has checked them.

| Moment | Text |
| --- | --- |
| Start | Je seltener deine Antwort, desto höher kommst du. |
| Example | Zum Beispiel: Nenne eine Mehlspeise. |
| Speed rule | Wer schneller ist, kommt noch höher. |
| Reading time | Uhr startet gleich |
| Speed bonus | davon 98 m fürs Tempo |
| Not on the list | Steht nicht auf unserer Liste. Probier was anderes. |
| Several matches | Bitte genauer. |
| Typo | Meinst du Wörthersee? |
| Skip button | Weiß nicht |
| Skip button, first tap | Sicher? Nochmal drücken |
| Time is up | Zeit ist um. Du bleibst auf 1.350 m. |
| Skipped | Ausgelassen. Du bleibst auf 1.350 m. |
| Summit passed | Schöckl geschafft. Ötscher: noch 193 m |
| Result | Endstation Schneeberg. Bis zum Grimming fehlen 101 m. |
| Nearly there | Ein Schlepplift mehr, und du wärst oben gewesen. |
| Speed would have been enough | Etwas schneller, und du wärst oben gewesen. |
| Under 100 m short | Das wäre sich zu Fuß ausgegangen. |
| Top | Weiter hinauf geht es in Österreich nicht. |
