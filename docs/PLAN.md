# Get Trashed — product plan

A party game app for a group of adult friends: one phone passed around the table, no internet, no accounts. A mix of classic party games with drinking, a deadpan drunk raccoon mascot and dry, self-aware humour. All app text is in English.

## Principles

- **Dead simple.** Big buttons, one card per screen, almost no explanatory text. If a screen needs instructions, the screen is wrong.
- **Fast.** Start a game in three taps. Every timed thing has a visible timer.
- **One phone, offline.** Everything runs on one device with no network. Pass-the-phone screens hide secret answers.
- **Funny, not cringe.** Copy is short, dry and deadpan ("Pick your poison", "Fine.", "Again. Obviously."). Never explain the joke.
- **Dares are silly, not sexual.** Chaotic, absurd and embarrassing (phones, exes, group chats, impressions, accents) — not lap dances, stripping or seductive acts. No dares that make players touch each other, apart from games like arm wrestling or thumb wars. Spicy questions can be about sex; spicy dares should not be.

## Platform

- Progressive web app first: installable to the home screen, works offline (service worker caches everything).
- Suggested stack: Vite + React + TypeScript, plain CSS. No backend. State in memory, custom cards and settings in localStorage.
- Later: wrap with Capacitor for the App Store and Google Play.

## Game flow

1. **Start** — logo (raccoon in a round sunburst badge), one "Let's go" button. A disco ball swings, stars twinkle; the logo itself stays still.
2. **Players** — add names (3–10 players).
3. **Selfie** — each player takes a selfie, or taps the raccoon to skip (gets a raccoon avatar).
4. **Doodle** — each player gets a random friend's selfie and 30 seconds to draw on it with a finger (4 colours, undo). The doodled photos become avatars for the whole game. Photos never leave the device.
5. **Pick a game** — grid of game tiles plus "Mix it up" (random games each round). Spice selector: Mild / Spicy / Unhinged (chili icons). Tapping a tile selects it with its own mini animation; "Let's go" starts.
6. **Round loop** — pass the phone → card → (reveal) → leaderboard → sometimes a new rule → next round.
7. **Game over** after 20 rounds (setting): podium for top 3, the passed-out raccoon, a punishment card for last place, "Again. Obviously." / "Home".

## Scoring and drinking

- Every card shows 1–3 sips (mild 1, spicy 2, unhinged 3 by default; the card can override).
- Task games (Truth or Dare, 5 Seconds, Charades): do it → +1 point; refuse or fail → drink the sips.
- Opinion games (Would You Rather, Never Have I Ever guess mode, trolley): the person whose turn it is answers in secret; everyone else guesses. Right guess → +1; wrong guess → drink.
- Leaderboard after every round, Kahoot-style: animated bars sliding, the leader gets confetti, the raccoon comments ("Ola is climbing. Bartek is… hydrating.").
- Last place at the end gets a final punishment card.

## Special mechanics

- **New rule** every few rounds, shown as "BREAKING NEWS" (scrolling ticker, siren). Example: "No saying 'yes'. Slip up, take a sip." The active rule stays as a small sticker at the top of the card screen until replaced.
- **Lifelines** — every player gets one random lifeline at the start; more can be won. Pass it on (give the task to someone else), Phone a friend (do it together), Nope (skip, no drinking), Reverse (the task goes back to whoever gave it).
- **Write your own card** — after a warm-up (around round 5), a player is asked to write a card: pick the game, type it, set sips and spice. It goes into the deck for this session (and is saved on the device).
- **Special cards** now and then: "Everyone drinks", "Pick who drinks".
- **Sound toggle** — every sound can be switched off with one button.

## The games

Cards for every game are in `content/cards.json`.

| Game | How it works on one phone |
|---|---|
| Truth or Dare | The player picks Truth or Dare; the card flies in from that side. "Did it +1" / "Drink N". 30 s timer. |
| Would You Rather | Two options. The player picks in secret, passes the phone; everyone else guesses on three; tap who called it. |
| Never Have I Ever | Two modes, alternate randomly: (a) classic — everyone who has done it drinks; (b) guess — the player answers in secret, the others guess. |
| Most Likely To | Everyone points at someone on three; whoever gets the most fingers drinks. The app just shows the card and a 3-2-1 countdown. |
| 5 Seconds | "Name 3 …". A bomb counts down 5 → 0 and explodes. Tick off 1-2-3; got all 3 → +1, else drink. |
| Trolley dilemma | Two random players each draw 3 characters and pick one to defend. Both get 60 s to argue. Then a plot twist is revealed for each character. The player whose turn it is pulls the lever: the trolley (a raccoon in a green trash bin) runs over one character — "SPLAT!". The losing defender drinks 2, the winning defender gets +1. |
| Shit Happens | The app shows 4 random situations; the player orders them from least to most painful (drag). Reveal the pain scores (1–100); each one in the wrong place = 1 sip. All correct = +1. |
| Cards Against Humanity style | Prompt card + each player picks an answer card (secretly, pass the phone); the reader picks the funniest. Later version. |
| Charades | Word on screen, 60 s timer, the player acts it out. Later version. |
| Who Wrote It? | Everyone types an anonymous answer to a question; the app shows them one by one; guess the author. Later version. |
| Impostor | Everyone sees the same secret word except one impostor who sees only the category; discuss, then vote. Later version. |

**First playable version (MVP):** Truth or Dare, Would You Rather, Never Have I Ever, Most Likely To, 5 Seconds, plus players, selfies and doodles, scoring, leaderboard, new rules, lifelines, game over. Then the trolley and Shit Happens, then the rest.

## Visual design

The screen designs are in `design/screens/` (one HTML file per screen; open them to read the exact layout, colours and copy — they were made in a design tool, so treat them as a reference, not as code to copy 1:1).

- **Colours:** pink background `#F9B8D6`, ink (text, outlines, dark screens) `#2B1030`, cream `#FFF6EE`, orange `#FF5A1F`, mustard `#FFC93C`, sky blue `#9ED8FF`, lime `#C9F27A`, lavender `#D9B8FF`, hot pink `#FF8FC7`. One strong background colour per screen.
- **Type:** Shrikhand for headings and big words (rotated −3°, hard offset shadow in orange or ink); Rubik 400–800 for everything else.
- **Shapes:** thick 3 px ink outlines, rounded corners 18–28 px, chunky "pressable" buttons with a solid 6 px bottom shadow, cards and stickers slightly tilted (±1–3°) like stickers stuck on crooked.
- **Icons:** inline SVG, chunky, coloured fills with ink outlines. No emoji in the UI.
- **Mascot:** a deadpan, slightly drunk raccoon in a crooked pink tiara. Images in `assets/mascot/` (see "Mascot moods" below). All stickers have a white sticker outline; the logo is a round crop without one.

### Mascot moods (assets/mascot)

| File | Used for |
|---|---|
| logo.png | Start screen badge, app icon |
| deadpan.png | Default, idle |
| tipsy.png | Someone drinks |
| hiccup.png | Random pop-up between cards |
| side-eye.png | Refusals, "Nope", card screen corner |
| pointing.png | "Your turn", Most Likely To, new rule |
| celebrating.png | Leader, podium (confetti is a separate animation) |
| sad.png | Wrong guess, last place, bomb exploded |
| peeking.png | Pass the phone (covers eyes) |
| passed-out.png | Game over |

Trolley characters are in `assets/trolley/`; `cards.json` links each character to its image where one exists (24 of 36 so far).

## Animation and sound

Rule: small reactions all the time, big moments only when it matters. Every animation ≤ 1 s so nothing slows the game down.

- Buttons squish like rubber ("boing").
- Cards land like they were thrown on a table, slightly crooked.
- Game tiles on tap: dice roll (Mix), flame flares and the tile glows (Truth or Dare), signpost spins (Would You Rather), hand pops up and waves (Never Have I Ever), arrow hits the target (Most Likely To), stopwatch turns into a bomb, swells and goes "KABOOM" (5 Seconds).
- Spice selector: chilis wiggle; Unhinged shakes the whole screen.
- Refusal: raccoon side-eye + crickets. Drinking: glug-glug + raccoon hiccup.
- Round win: confetti + kazoo fanfare. Loss: sad trombone "wah-wah-wah" + falling tiara.
- New rule: siren, scrolling BREAKING NEWS ticker, card slides in.
- Leaderboard: bars slide, whoever moves up bounces.
- Game over: confetti rain, podium bars grow from the bottom.

Use short, cartoonish sound effects (free sound libraries, check the licence) and keep them all behind the sound toggle.

## Out of scope for now

Accounts, online multiplayer (one phone per player), payments, real face-tracking filters, age gate (it is for a known group of adult friends).
