# Get Trashed

A party game app: one phone passed around the table, a deadpan drunk raccoon, and a mix of Truth or Dare, Would You Rather, Never Have I Ever, Most Likely To, 5 Seconds, a trolley dilemma and more.

- `docs/PLAN.md` — the full plan: rules, flow, design, animations
- `content/cards.json` — every card in the game
- `design/screens/` — screen designs (reference)
- `assets/` — the raccoon and the trolley characters

## The app

Playable so far: start screen, players, selfies (or a raccoon), 30 seconds to doodle on a random friend's selfie (the doodles become everyone's avatars), pick a game with the spice level (Truth or Dare, Would You Rather, Never Have I Ever, Most Likely To, 5 Seconds, Trolley Problem, Shit Happens, Cards Against Us, Charades, Who Wrote It?, Impostor, or Mix it up for a random game each round), pass the phone, sips and points, a new house rule every few rounds (BREAKING NEWS), special cards now and then (Everyone drinks, Pick who drinks, The leader drinks, Last place drinks), lifelines in Truth or Dare and 5 Seconds (one each at the start, another for every 3 points), a player writes their own card in round 5 and then every 8 rounds (only for a game being played; it comes up next, with a "by" sticker, and is forgotten when the game ends), sound effects and a background music loop made in the browser, each with an on/off button (start screen and leaderboard), leaderboard after every round, game over with a podium and a punishment for last place.

- `src/` — the app (React + TypeScript, plain CSS). One file per screen in `src/screens/`.
- `content/cards.json` — the app reads every card from here, including the last-place `punishments`, the house `rules` and the `specials`.
- `public/icons/` — home-screen icons made from `assets/mascot/logo.png`.

### Run it on a computer

```bash
npm install
npm run dev
```

Then open the address it prints. Phones on the same Wi-Fi can open the "Network" address it prints.

### Put it online

`.github/workflows/pages.yml` publishes the app to GitHub Pages after every push to `main`. One-time setup: make the repository public (GitHub Pages on a private repository needs a paid plan), then Settings → Pages → Source: **GitHub Actions**. The address will be `https://mmm752.github.io/get-trashed/`.

On the phone, open that address, then add it to the home screen (iPhone: Share → Add to Home Screen; Android: menu → Install app). After the first visit it works with no internet.
