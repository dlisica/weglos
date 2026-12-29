# weglos

weglos is a daily quiz in which rarer correct answers take you higher up the mountain. This document holds every colour, text style, component and animation used in the [playable POC](https://dlisica.github.io/weglos/).

## The idea: Am Seil

The whole screen is one rope, one slope and one colour. One person travels through all of it, and your answer decides which ride picks him up.

- **One rope.** It climbs 1 in 3 on every screen and never changes direction. The name, the rides and the finished round all hang on it.
- **One slope.** The snow is where the text stands. There are no cards and no boxes.
- **One colour.** The sky is a flat field, and each ride brings its own.
- **One mountain.** Every place on the slope is a real altitude, from the valley to the Großglockner. The camera stays close to him, and one button shows the whole mountain.
- **One person.** He waits on the slope while you type. The ride takes him as far up as your answer is worth, where he gets off and waits again.

## Rides

The five rarity levels are five ways up. The rarer the answer, the better the ride.

| Level | Ride | Climb | Sky | First remark |
| --- | --- | --- | --- | --- |
| 1 | Zu Fuß | 100 m | `sun` | Da geht heute halb Österreich. |
| 2 | Schlepplift | 250 m | `ice` | Nicht hinsetzen. |
| 3 | Sessellift | 450 m | `rose` | Bügel zu. |
| 4 | Gondel | 650 m | `blue` | Sitzheizung gibt es keine. |
| 5 | Materialseilbahn | 900 m | `coral` | Eigentlich nur für Bier zugelassen. |
| – | Zeit ist um | 0 m | `fog` | Der Lift ist ohne dich gefahren. |

### Speed bonus

Every second left on the clock adds 1 % to the climb of the ride, up to 25 %. The clock starts 3 seconds after the question appears. Until then nothing can be typed or sent. After that it never stops, also not during „Meinst du …?“. A Gondel with 15 seconds left brings 650 m plus 98 m. The bonus always stays smaller than the step to the next ride, so a rarer answer always wins.

The start screen only says that faster answers climb higher, without numbers. While they type, the bonus counts down under the answer line. After the answer, the metres show how much of them came from speed.

Levels 1 to 5 have three remarks each, so a round rarely repeats one. All of them are in `rides.js`.

## Colour

- `red` is the start screen, `ice` is every question, `blue` is the result. The other skies belong to a ride.
- Text on a sky is `ink`. Only `red` and `blue` carry `snow` text.
- Text in the snow is always `ink`, also the answer you are typing. `signal` is only for the last 10 seconds and for hover.
- No gradients, shadows or outlines. There is one theme, and the game looks the same in light and dark mode.

## Type

One typeface: Familjen Grotesk, free on Google Fonts. Figures and headings are bold and tightly set, because the metres are the reward. Running text is medium.

## Drawing

Rides are flat shapes with no outlines, with `ink` for everything mechanical. The person always wears the same: yellow hat, green jacket, red rucksack, red boots, blue skis. Nobody else appears in the game. Each hangs from the point (0, 0), with the snow 310 units below. A new ride needs one drawing with him and one without, one sky and three remarks.

## Layout

The game is made for phones first.

| | Phone and upright tablet | Landscape from 760px and phones held sideways |
| --- | --- | --- |
| Snow and text | Bottom, full width | Lower right |
| Person and ride | Centre. Left while typing | Left third |
| View button | Top right, round | Bottom left, with words |
| Altitude | Top left. Beside him while typing | Top left |

The text decides how much snow it needs, and the rope takes the rest. On phones and tablets a question always uses only the part above the keyboard, whether the keyboard is open or not, so nothing jumps when it opens, closes or comes back. „Meinst du …?“ takes the place of the question and answer line there, and the keyboard stays open. Tap targets are at least 48px high.

## Motion

| What | How long | How it moves |
| --- | --- | --- |
| Pick-up | 1 s | The empty ride comes up the rope and brakes, he jumps on. On foot he simply starts walking |
| Trip | 4.5 s, on foot 5 s | Trees, or rocks above 1,900 m, pass by. The road is as long as the metres won, and every trip takes the same time. So walking is slow and the Materialseilbahn is nine times as fast. The altitude counts along, and a flag goes up on every summit he passes |
| Sky | 0.8 s | The new colour is pulled in along with the ride |
| View button | 0.7 s | The view pulls back to the whole mountain, or closes in on him |
| Next question | 1.1 s | He gets off, and the empty ride leaves uphill |
| Missed question | 2.4 s | An empty bar passes. He jumps for it and misses. Then the sign turns to the next number |
| Typing | Short | He nods with every key, and the rope trembles |
| Wrong try | 0.34 s | He shakes his head, and the answer line shakes |
| Reading time | 3 s | The empty clock fills up and the round button is pale. Then the clock starts to shrink |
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
| Time is up | Zeit ist um. Du bleibst auf 1.350 m. |
| Summit passed | Schöckl geschafft. Ötscher: noch 193 m |
| Result | Endstation Schneeberg. Bis zum Grimming fehlen 101 m. |
| Nearly there | Ein Schlepplift mehr, und du wärst oben gewesen. |
| Speed would have been enough | Etwas schneller, und du wärst oben gewesen. |
| Under 100 m short | Das wäre sich zu Fuß ausgegangen. |
| Top | Weiter hinauf geht es in Österreich nicht. |
