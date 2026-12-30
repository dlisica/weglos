# weglos: POC plan and spec

Status: 30 December 2026

## What the POC must prove

The POC answers one question: do Austrians come back the next day and share it without being asked? Up to 100 invited people play one round a day for 14 days.

## Rules and scoring

Each day has 7 questions with many correct answers, and rarer answers climb higher. Quick answers earn a small bonus. Everyone gets the same questions, with 30 seconds and one accepted answer for each. A missed question adds 0 m.

The five levels are five ways up the mountain. A common answer goes on foot, and the rarest rides the Materialseilbahn, the goods cableway that supplies mountain huts.

| Level | Name in the game | Climb | Editor’s guide: how many people would say it |
| --- | --- | --- | --- |
| 1 | Zu Fuß | 100 m | More than 20% |
| 2 | Schlepplift | 250 m | 8–20% |
| 3 | Sessellift | 450 m | 3–8% |
| 4 | Gondel | 650 m | 1–3% |
| 5 | Materialseilbahn | 900 m | Less than 1% |

The Großglockner should be rare but possible.

### What each question contributes

All seven questions count the same: each adds 0 to 1,125 m. That is the full climb of the ride plus the speed bonus. The result is the sum of the seven, capped at 3,798 m. Any surplus only breaks ties in the ranking.

**Speed bonus:** every second left on the clock adds 1% to the ride’s climb, up to 25%. So the first 5 seconds earn the full bonus, and then it shrinks by 1% a second.

| Ride | 1 second left | 15 seconds left | 25 or more left |
| --- | --- | --- | --- |
| Zu Fuß | 101 m | 115 m | 125 m |
| Schlepplift | 253 m | 288 m | 313 m |
| Sessellift | 455 m | 518 m | 563 m |
| Gondel | 657 m | 748 m | 813 m |
| Materialseilbahn | 909 m | 1,035 m | 1,125 m |

- A rarer answer always beats a faster one. To keep it that way, the bonus must stay below 38%, the step from Gondel to Materialseilbahn.
- The clock starts 3 seconds after the question appears, so there is time to read. Until then nothing can be typed or sent.
- Once started, the clock never stops, also not during „Meinst du …?“, so nobody can use it to win time to think. The bonus is fixed when the answer is accepted. An answer accepted after time has run out gets no bonus.
- „Weiß nicht“ skips a question. The button asks „Sicher? Nochmal drücken“ first, so that a slip of the thumb costs nothing. A skipped question counts like a question that ran out of time: no metres, and there is no way back to it.
- Later questions are not worth more.
- Rejected attempts and confirmed typos cost nothing.
- The Großglockner takes at least four answered questions. In a simulation with assumed players and answer times, about 6% of rounds reach it, up from 1% without the bonus. If the first test shows more, lower the bonus to 20%.

## The climb

Players pass ten real summits, and the list includes the highest point of all nine Bundesländer. Three more sit between 1,400 m and 2,400 m, so there is always a next summit within reach.

| Altitude | Summit | Bundesland | Why it is there |
| --- | --- | --- | --- |
| 542 m | Hermannskogel | Wien | Highest point |
| 884 m | Geschriebenstein | Burgenland | Highest point |
| 1,445 m | [Schöckl](https://de.wikipedia.org/wiki/Sch%C3%B6ckl) | Steiermark | Graz’s local mountain |
| 1,893 m | [Ötscher](https://de.wikipedia.org/wiki/%C3%96tscher) | Niederösterreich | Fills the gap |
| 2,076 m | Schneeberg | Niederösterreich | Highest point |
| 2,351 m | [Grimming](https://de.wikipedia.org/wiki/Grimming) | Steiermark | Fills the gap |
| 2,995 m | Hoher Dachstein | Oberösterreich, Steiermark | Highest point |
| 3,312 m | Piz Buin | Vorarlberg | Highest point |
| 3,657 m | Großvenediger | Salzburg | Highest point |
| 3,798 m | Großglockner | Kärnten, Tirol | Highest point, end goal |

The highest points and their heights come from [Bergwelten](https://www.bergwelten.com/a/die-hoechsten-berge-oesterreichs). Sources differ by a few metres on the Großvenediger, so keep one source for all of them.

The result always names the last summit passed and the distance to the next: „Endstation Schneeberg. 2.200 m. Bis zum Grimming fehlen 151 m.“ Below 542 m it says „Noch im Tal“.

## Content and tone

The questions carry the humour, and the interface stays dry. An Austrian must check every question and every line of text, including the drafts below.

### Daily mix

| Slot | Type | Example question | Obvious answer | Rare answer |
| --- | --- | --- | --- | --- |
| 1 | Easy start | Nenne einen österreichischen See. | Wörthersee | Vilsalpsee |
| 2 | Everyday life | Was kann man am Würstelstand bestellen? | Käsekrainer | Buckel |
| 3 | Language | Welches österreichische Wort müsste man in Hamburg erklären? | Sackerl | Lurch |
| 4 | On the move | Nenne einen Bahnhof an der Westbahn zwischen Wien und Salzburg. | Linz | Frankenmarkt |
| 5 | Culture and sport | Wer ist für Österreich Skirennen gefahren? | Marcel Hirscher | Trude Jochum-Beiser |
| 6 | General knowledge | Nenne ein Land ohne Meerzugang. | Schweiz | Eswatini |
| 7 | Slightly absurd finish | Was hängt oder steht in jeder Berghütte herum? | Gästebuch | Fliegenfänger |

The first full set, ready for testing: Day 1 questions

### Voice

Write the way a dry, friendly hut landlord talks: short, and never trying to be funny.

- Use normal Austrian German and „du“, with words Austrians really use: heuer, Jause, eh, Sackerl.
- Never spell out dialect in the interface („Griaß di“, „I bin“). Dialect belongs in questions and answers.
- Skip the postcard clichés: Sisi, Mozart, yodelling, Lederhosen.
- No youth slang, no exclamation marks and no emoji in the interface.
- Don’t make the same Bundesland the joke twice in a week.

| Moment | Write | Avoid |
| --- | --- | --- |
| Start | Je seltener deine Antwort, desto höher kommst du. Sieben Fragen bis zum Großglockner. Wer schneller ist, kommt noch höher. | Servus, Gipfelstürmer! |
| Common answer | Zu Fuß. +118 m, davon 18 m fürs Tempo. Gitti wollte eh gehen. | Leider langweilig! |
| Rare answer | Materialseilbahn. +1.035 m, davon 135 m fürs Tempo. Ferdl passt auf das Bier auf. Zwei fehlen schon. | Wahnsinn, du Legende! |
| Not recognised | Steht nicht auf unserer Liste. Gitti schaut dich über die Brille an. | Falsch! |
| Time is up | Zeit ist um. Der Lift ist ohne Ferdl gefahren. Ihr bleibt auf 1.350 m. | Oje, zu langsam! |
| Skipped | Ausgelassen. Der Lift ist ohne Ferdl gefahren. Ihr bleibt auf 1.350 m. | Schade, aufgegeben! |
| Already played | Für heute warst du oben. Morgen um 6 geht’s weiter. | Komm bald wieder! |

### Ferdl and Gitti

The player answers, but somebody else has to ride. Before the first round the player chooses who: Ferdl, who would rather ride and always has a snack with him, or Gitti, who would rather walk. The narrator talks about them in one dry sentence at a time. They never speak themselves.

| Moment | Ferdl | Gitti |
| --- | --- | --- |
| Zu Fuß | Ferdl fragt, wo da der Lift ist. | Gitti wollte eh gehen. |
| Sessellift | Ferdl hat ein Sitzkissen mit. Eines. | Gitti findet ihn zu langsam. |
| Wrong try | Ferdl hätte das auch gesagt. | Gitti schaut dich über die Brille an. |
| New summit | Ferdl hat schon bestellt. | Gitti sieht den nächsten. |
| End of the round | Ferdl findet, das reicht für heute. | Gitti wäre noch weitergegangen. |

- **Remarks:** each of them has 25 lines for rides, misses, wrong tries and summits, plus a few for the end. All are in [riders.js](../riders.js), and all are drafts until an Austrian has checked them.
- **Per Du from 1,000 m:** on Austrian mountains people [say du from about 1,000 m](https://www.tirol.at/magazin/anrede). Below that the two are „Herr Ingenieur“ and „Frau Magister“, above it Ferdl and Gitti.
- **The other one** turns up now and then, waves from the slope, and is mentioned at the end.
- **The rucksack:** players who come back see what is in the rucksack today, one thing for each day of the week. It follows the calendar and counts nothing, so it is not a streak. It is still a small reason to come back, so keep it in mind when reading the return rate.

### How much content

The test needs 98 questions, plus 7 in reserve.

## Design

The look is called Am Seil: one rope, one slope and one colour at a time, and everything on it is built from layers, from the trees to the buttons. Its fonts are Special Gothic and Special Gothic Expanded One, both free. The player chooses one of two riders, Ferdl or Gitti, who travels through the whole round. The rider waits on the slope while the player types, and the answer decides which ride picks them up and how far it takes them. The rope begins at a wooden valley station, „Tal“, and ends on the peak of the Großglockner. Try it in the [playable game](https://dlisica.github.io/weglos/); every colour, component and animation is in [DesignSystems](design-system/README.md), and [docs/art](art/README.md) explains how the pictures are made. The look before 30 December 2026 is kept on the branch [design-v1](https://github.com/dlisica/weglos/tree/design-v1), and the version with a single rider on [design-v2](https://github.com/dlisica/weglos/tree/design-v2).

| Screen | What it shows |
| --- | --- |
| Start | The six letters of weglos hanging on the rope, with the rider waiting below, what the game is, one example with a common and a rare answer, and the rules without percentages. The example question must never be in a round |
| Choice | „Wer fährt heute?“ Both stand on the slope and face the player. The one who is tapped comes forward and gets ready, then the button „Mit Ferdl fahren“ or „Mit Gitti fahren“ appears. Asked once; the choice is kept on the device |
| Coming back | The chosen rider waves, with today’s thing from the rucksack. One button starts, a quiet one switches to the other rider |
| Question | The rider waiting at their altitude with the next summit ahead, question, answer line, a clock of 30 slices, the speed bonus counting down, the question number at the top left, such as „Frage 3/7“, and the button „Weiß nicht“ to skip |
| Answer | The ride picking up the rider and the trip to the new altitude, about 5 seconds for every ride, so more metres mean a longer road and a faster ride, metres gained, how much of them came from speed, official answer, one dry remark about the rider and the next summit |
| Missed or skipped question | An empty bar that passes without stopping. The rider stays there and turns to the player |
| Result | Last summit, altitude and all seven rides on one rope; tapping a ride shows its answer. The rider stands beside the buttons, and one line says where the other one is |
| Sharing | An upright picture of the rider on the best ride of the round, with „Gitti und ich“ and the altitude, without any answers |

- **Phones first:** while the player answers, the mountain scrolls away, and only the question number, „Weiß nicht“, the question, the answer line and the clock are left above the keyboard. „Meinst du …?“ appears right under the answer line. The mountain comes back for the ride, and also when the player closes the keyboard. A tap on the screen opens the keyboard again. After a wrong try the rider looks up from behind the keyboard, if there is room, and is gone with the next letter.
- **Question number:** always at the top left, on the question and on the result.
- **Two views:** the default is close to the rider and shows the part of the mountain they are on. One button switches to the whole mountain with the round so far, and back. It works during questions and after answers, and the choice stays until the end of the round. In both views every altitude is in its true place. On the whole mountain the rider, the ride and the station are small and the summits are big, so it looks like a mountain and not like a ramp.
- **Wide screens:** in landscape from 760px, and on phones held sideways, the text moves to the lower right and the ride to the left.

The playable game covers one fixed round. It still keeps the answer list in the browser, saves only who rides, on the player’s own device, and shares only the picture, so R2, R3, R8 and R10 to R14 are open.

## Requirements

The POC is a mobile website with 14 requirements. If time runs short, drop R8 and R10 first.

| ID | Requirement | Done when |
| --- | --- | --- |
| R1 | Players join through a group link, without an account | A new player reaches question 1 in three taps, with the choice of the rider. Everybody else needs one |
| R2 | One round a day, the same for everyone | It changes at 6:00 Vienna time, and nobody can play it twice on one device |
| R3 | 30 seconds per question after 3 seconds to read, timed by the server | Changing the phone’s clock has no effect on the time or the speed bonus |
| R4 | Free text answers, with retries until time is up | The first accepted answer counts and ends the question |
| R5 | „Meinst du …?“ for typos | The question stands under the text field, which stays open for corrections. The clock and the phone keyboard keep going, and no metres are shown |
| R6 | Feedback after each answer | Level, metres gained, the part earned by speed, the new altitude and its place on the mountain are visible, close up or as a whole |
| R7 | Result screen | It shows altitude, last summit, metres to the next one and all seven levels |
| R8 | Answers worth knowing | After finishing, players see three rare answers per question |
| R9 | Sharing without spoilers | One tap opens the phone’s share menu with picture, text and link |
| R10 | Gipfelbuch: the group’s ranking for the day | It lists nicknames and altitudes from the same group link |
| R11 | Reload safety | Reloading returns to the same question with the time that is left |
| R12 | „Sollte gelten“ button | A rejected answer lands in the review list with one tap |
| R13 | Event log | Every number in the test plan can be calculated from it |
| R14 | Privacy notice and Impressum | Both are linked from every page |

Shared text, as a draft:

> weglos, Tag 3: 2.436 m Zu Fuß 1 · Schlepplift 2 · Sessellift 2 · Gondel 1 · Materialseilbahn 0 · verpasst 1 Endstation Grimming.

**Left out on purpose:** accounts, push notifications, payments, ads, an archive, streaks, live rarity, app stores and a version for Germany. Streaks and reminders would also inflate the return rate, which the test needs to measure honestly.

## Answer checking

A correct answer with a typo should never cost a player the question. Exact matches always come first, so someone who types „Iran“ is never asked about „Irak“.

![Answer check: exact matches count at once, near misses get a question](answer-check.svg)

- **Typo limit:** none up to 3 letters, one up to 7 letters, two beyond that. Two swapped letters count as one typo.
- **Several equally close answers:** say „Bitte genauer“ without naming them.
- **Skipping:** „Weiß nicht“ works from the moment the clock starts and is hidden while „Meinst du …?“ is open. The first tap turns it red and asks „Sicher? Nochmal drücken“ for 4 seconds, and only a second tap skips. Typing takes the question back. A tap within half a second after typing and a double tap are ignored, because they are probably slips of the thumb.
- **Time runs out with text in the field:** check it automatically, and allow 5 seconds to confirm a near miss. The same 5 seconds apply if „Meinst du …?“ is already open.
- **Daily review:** go through rejected inputs each evening and add what is missing. If a rejected answer should have counted, correct that player’s altitude too.

## Technical setup

A small TypeScript website on Cloudflare Workers with a D1 database is enough, and hosting should cost nothing. At 100 players and about 20 requests each, the POC makes around 2,000 requests a day. The free plan allows [100,000 requests](https://developers.cloudflare.com/workers/platform/limits/) and [100,000 written rows](https://developers.cloudflare.com/d1/platform/pricing/) a day. A domain costs extra.

### Rules for the build

- The browser only receives a question when it starts. It never receives the answer list.
- The server keeps the time, checks answers and adds up the metres.
- Questions live in a spreadsheet and are imported by a script. The script rejects duplicates, questions with too few answers and levels with fewer than three.
- Metres, timer, speed bonus and summits are settings, so they can change without touching the code.

### Data

| Record | What it stores |
| --- | --- |
| Question and its answers | See the example question object below |
| Round | Date, its seven questions in order |
| Player | Random ID, nickname, group, first day |
| Play | Player, round, start and end time, altitude |
| Attempt | Play, question, typed text, matched answer, outcome, seconds left, metres gained |
| Event | Link opened, result shown, share tapped, new player from a shared link |

### Example question object

The import script turns each question in the spreadsheet into one JSON object with its answers inside. This example is shortened to one answer per level, so the import would reject it as it stands.

```json
{
  "id": "q-0001",
  "type": "easy_start",
  "text": "Nenne einen österreichischen See.",
  "status": "draft",
  "source": "https://en.wikipedia.org/wiki/List_of_lakes_of_Austria",
  "completeList": false,
  "answers": [
    {
      "id": "woerthersee",
      "name": "Wörthersee",
      "aliases": ["Woerthersee", "Vrbsko jezero"],
      "level": 1
    },
    { "id": "attersee", "name": "Attersee", "aliases": [], "level": 2 },
    { "id": "weissensee", "name": "Weißensee", "aliases": [], "level": 3 },
    { "id": "erlaufsee", "name": "Erlaufsee", "aliases": [], "level": 4 },
    { "id": "vilsalpsee", "name": "Vilsalpsee", "aliases": [], "level": 5 }
  ]
}
```

| Field | Rule |
| --- | --- |
| `id` | Never changes once the question or answer is live, because rounds and attempts refer to it |
| `type` | One of the seven slots in the daily mix: `easy_start`, `everyday_life`, `language`, `on_the_move`, `culture_sport`, `general_knowledge`, `absurd_finish` |
| `status` | `draft`, `checked` or `live`. Only an Austrian editor sets `checked` |
| `source` | Where the answers can be confirmed |
| `completeList` | `true` only if every correct answer is included. The question may then have fewer than 40 answers |
| `name` | The official spelling, shown to the player after a match |
| `aliases` | Synonyms, abbreviations and plural forms. A good alias list matters more than the typo check. Differences in capitals, accents, spaces or hyphens need no alias, because answer checking ignores them |
| `level` | 1 (Zu Fuß) to 5 (Materialseilbahn), set by the editor |

Metres are a setting for each level, and the date and slot belong to the round, so none of them is in the object.

### Privacy

The choice of Ferdl or Gitti stays in the browser’s own storage and is never sent. Store no email addresses, no real names and no IP addresses in the database. Delete the typed answers and player IDs 90 days after the test. Have the privacy notice and Impressum checked before a public launch.

## The 100-person test

Invite 60 people and keep 40 places for players they bring along. That way the test also shows whether the game spreads by itself.

- Recruit whole groups, such as friends, colleagues or a club. Rankings and sharing only work among people who know each other.
- Mix Vienna, another city and the countryside, and include people over 40.
- Give each group its own link, and don’t send reminders.
- Ask two questions on day 3 and day 14: „Welche Frage war die schlechteste?“ and „Würde dir das Spiel fehlen?“

The targets below are proposals, not industry figures. Agree on them before the test, so the result can’t be argued away afterwards.

| What to measure | Target | If it fails |
| --- | --- | --- |
| Started rounds that get finished | 85% | Too long or too hard |
| Players from day 1 who return on day 2 | 50% | The core game isn’t fun enough |
| Players from day 1 who play on day 7 | 30% | Content gets stale, or no habit forms |
| Finished rounds that get shared | 20% | The result isn’t worth showing |
| New players who came through a shared link | 15 people | It won’t grow without a budget |
| Rejected answers that should have counted | 5% at most | Answer lists are too thin |

**Go** if both return targets are met and at least 15 people came through shared links. **Fix and repeat** for anything in between, such as people returning but not sharing. **Stop or rethink** if fewer than 30% return on day 2.

## Build order

Start with the questions, not the code.

1. **Paper test.** Write one full day and play it with five Austrians, in person or on a call. Move on when four of them ask for another round.
2. **Lock the rules.** Adjust timer, levels, metres and speed bonus to what the paper test showed.
3. **Content for week one.** Write, rate and check 49 questions. Time the first seven to see how long the rest will take.
4. **Core game, plain look.** Build rounds, timer, answer checking and altitude. This can run alongside step 3.
5. **Result, sharing, ranking and event log.**
6. **Design system and animations.** The look is set in the Design section. Apply it to each new screen as it is built.
7. **Dry run.** Let five to ten people play for three days, then fix what breaks.
8. **The 14-day test.** Write week two alongside it, using what week one taught you.
9. **Decide** using the targets above.
