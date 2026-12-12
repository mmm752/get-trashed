// All card text comes from content/cards.json. Nothing here invents cards.
import cards from '../content/cards.json';

export type Spice = 'mild' | 'spicy' | 'unhinged';
export type TodKind = 'truth' | 'dare';
/** Card piles, named as in content/cards.json. */
export type Deck = TodKind | 'wyr' | 'nhie' | 'most_likely' | 'five_seconds';

export interface Card {
  text: string;
  level: Spice;
  sips: number;
  /** A card a player wrote during a game. */
  author?: string;
}

const DEFAULT_SIPS: Record<Spice, number> = { mild: 1, spicy: 2, unhinged: 3 };

function asCards(list: { text: string; level?: string; sips?: number }[]): Card[] {
  return list.map((c) => {
    const level = (c.level ?? 'mild') as Spice;
    return { text: c.text, level, sips: c.sips ?? DEFAULT_SIPS[level] };
  });
}

const pools: Record<Deck, Card[]> = {
  truth: asCards(cards.truth),
  dare: asCards(cards.dare),
  wyr: asCards(cards.wyr),
  nhie: asCards(cards.nhie),
  most_likely: asCards(cards.most_likely),
  five_seconds: asCards(cards.five_seconds),
};

/* ---------- cards written by players ---------- */

// They live only for the game they were written in: never saved, gone when the next game starts.
const queued: Record<Deck, Card[]> = { truth: [], dare: [], wyr: [], nhie: [], most_likely: [], five_seconds: [] };

// Older versions saved them on the phone. Forget those.
try {
  localStorage.removeItem('get-trashed:cards');
} catch {
  /* fine */
}

/** A player's card: it is dealt the next time its game comes up, before any card from the deck. */
export function addCard(deck: Deck, card: Card) {
  queued[deck].push(card);
}

/** Piles that still hold a player's card, oldest first. */
export function pendingDecks(): Deck[] {
  return (Object.keys(queued) as Deck[]).filter((d) => queued[d].length > 0);
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const strip = (t: string, start: RegExp) => t.trim().replace(start, '').replace(/[.?!…\s]+$/, '').trim();

/** Tidy what a player typed so it reads like the other cards in that game. */
export function tidyCard(deck: Deck, raw: string): string {
  const t = raw.replace(/\s+/g, ' ').trim();
  if (!t) return '';
  switch (deck) {
    case 'nhie': {
      const body = strip(t, /^never\s+have\s+i\s+ever\b[\s,.…]*/i);
      return body ? `Never have I ever ${body}.` : '';
    }
    case 'wyr': {
      const body = strip(t, /^would\s+you\s+rather\b[\s,.…]*/i);
      return body ? `Would you rather ${body}?` : '';
    }
    case 'most_likely': {
      const body = strip(t, /^(who('|’)?s|who\s+is)?\s*most\s+likely\s+to\b[\s,.…]*/i);
      return body ? `Who's most likely to ${body}?` : '';
    }
    case 'five_seconds': {
      const body = strip(t, /^name\s+(3|three)\b[\s,.…]*/i);
      return body ? `Name 3 ${body}` : '';
    }
    default: {
      // Truths ask, dares tell.
      const end = /[.?!…]$/.test(t) ? '' : deck === 'truth' ? '?' : '.';
      return cap(t) + end;
    }
  }
}

const punishments: string[] = (cards as { punishments?: { text: string }[] }).punishments?.map((p) => p.text) ?? [];

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * How often each level shows up for the chosen spice.
 * Hotter settings also deal the milder cards (with their smaller sips):
 * Spicy = spicy + mild, Unhinged = unhinged + spicy + mild.
 */
const MIX: Record<Spice, [Spice, number][]> = {
  mild: [['mild', 1]],
  spicy: [['spicy', 0.6], ['mild', 0.4]],
  unhinged: [['unhinged', 0.5], ['spicy', 0.3], ['mild', 0.2]],
};

/** A shuffled pile per game and level: no card repeats until its pile runs out. */
const piles = new Map<string, Card[]>();

export function resetDecks() {
  piles.clear();
  for (const d of Object.keys(queued) as Deck[]) queued[d] = [];
  bags.clear();
}

function pickLevel(spice: Spice): Spice {
  let roll = Math.random();
  for (const [level, weight] of MIX[spice]) {
    roll -= weight;
    if (roll <= 0) return level;
  }
  return spice;
}

const LEVELS: Spice[] = ['mild', 'spicy', 'unhinged'];

export function draw(kind: Deck, spice: Spice): Card {
  const mine = queued[kind].shift();
  if (mine) return mine;
  let level = pickLevel(spice);
  // A pile with no cards at this level (Most Likely To has no unhinged ones): step down to the next level that has some.
  while (!pools[kind].some((c) => c.level === level) && level !== 'mild') level = LEVELS[LEVELS.indexOf(level) - 1];
  if (!pools[kind].some((c) => c.level === level)) level = pools[kind][0].level;
  // A tiny pile (say, one player-written card at a level the game has none of) plays once, then steps down.
  while (level !== 'mild' && piles.get(`${kind}:${level}`)?.length === 0 && pools[kind].filter((c) => c.level === level).length < 5) {
    const lower = LEVELS.slice(0, LEVELS.indexOf(level)).reverse().find((l) => pools[kind].some((c) => c.level === l));
    if (!lower) break;
    level = lower;
  }
  const key = `${kind}:${level}`;
  let pile = piles.get(key);
  if (!pile || pile.length === 0) {
    pile = shuffle(pools[kind].filter((c) => c.level === level));
    piles.set(key, pile);
  }
  return pile.pop()!;
}

export function randomPunishment(): string {
  if (punishments.length === 0) return 'Finish your drink.';
  return punishments[Math.floor(Math.random() * punishments.length)];
}

export function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/** "Would you rather A or B?" → ["A", "B"]. Falls back to the whole question if it can't be split. */
export function splitRather(text: string): [string, string] | null {
  const body = text.replace(/^would you rather\s+/i, '').replace(/\?\s*$/, '').trim();
  const parts = /,\s+or\s+/i.test(body) ? body.split(/,\s+or\s+/i) : body.split(/\s+or\s+/i);
  if (parts.length !== 2) return null;
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  return [cap(parts[0].trim()), cap(parts[1].trim())];
}

/* ---------- new rules ("BREAKING NEWS") ---------- */

export interface Rule {
  text: string;
  sticker: string;
  level: Spice;
}

const rules: Rule[] = ((cards as { rules?: Rule[] }).rules ?? []).map((r) => ({ ...r, level: (r.level ?? 'mild') as Spice }));
export const RULES_NOTE: string = (cards as { rules_note?: string }).rules_note ?? 'Slip up, take a sip.';

/** A new rule at or below the chosen spice, never the one already in play. */
export function drawRule(spice: Spice, current: Rule | null): Rule | null {
  const max = LEVELS.indexOf(spice);
  const pool = rules.filter((r) => LEVELS.indexOf(r.level) <= max && r.text !== current?.text);
  return pool.length ? pick(pool) : null;
}

/* ---------- special cards ---------- */

export type SpecialKind = 'everyone' | 'pick' | 'leader' | 'last';
export interface Special {
  kind: SpecialKind;
  title: string;
  line: string;
  sips: number;
}

const specials: Special[] = (cards as { specials?: Special[] }).specials ?? [];

export function drawSpecial(): Special | null {
  return specials.length ? pick(specials) : null;
}

/* ---------- the later games ---------- */

/** One shuffled pile per name: deal n items, reshuffling only when the pile runs out. */
const bags = new Map<string, unknown[]>();
function deal<T>(name: string, list: T[], n: number): T[] {
  const outList: T[] = [];
  let bag = bags.get(name) as T[] | undefined;
  for (let i = 0; i < n; i++) {
    if (!bag || bag.length === 0) {
      bag = shuffle(list.filter((x) => !outList.includes(x)));
      bags.set(name, bag);
    }
    const next = bag.pop();
    if (next !== undefined) outList.push(next);
  }
  return outList;
}
export function resetBags() {
  bags.clear();
}

const levelOk = (level: string | undefined, spice: Spice) => LEVELS.indexOf((level ?? 'mild') as Spice) <= LEVELS.indexOf(spice);
/** Category names from cards.json, without the emoji (no emoji in the UI). */
export const cleanCategory = (c: string | undefined) => (c ?? '').replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}️‍]/gu, '').trim();

// Trolley: characters with their raccoon pictures, and plot twists.
const trolleyPictures = import.meta.glob('../assets/trolley/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export interface Character {
  text: string;
  image?: string;
}
const characters: Character[] = (cards.trolley_characters as { text: string; image?: string }[]).map((c) => ({
  text: c.text,
  image: c.image ? trolleyPictures[`../${c.image}`] : undefined,
}));
const twists: string[] = (cards.trolley_twists as { text: string }[]).map((t) => t.text);
export const dealCharacters = (n: number) => deal('trolley', characters, n);
export const dealTwists = (n: number) => deal('twists', twists, n);

// Shit Happens: situations with a pain score 1–100.
export interface Mishap {
  text: string;
  pain: number;
}
const mishaps: Mishap[] = cards.shit_happens as Mishap[];
/** Four situations, no two with the same pain score. */
export function dealMishaps(n = 4): Mishap[] {
  const picked: Mishap[] = [];
  for (let tries = 0; picked.length < n && tries < 40; tries++) {
    const [m] = deal('shit', mishaps, 1);
    if (m && !picked.some((p) => p.pain === m.pain)) picked.push(m);
  }
  return picked;
}

// Cards Against Humanity style.
export interface Prompt {
  text: string;
  blanks: number;
}
const prompts: Prompt[] = (cards.cah_prompts as { text: string; blanks?: number }[]).map((p) => ({ text: p.text, blanks: p.blanks ?? 1 }));
const answers = cards.cah_answers as { text: string; special?: string }[];
export const dealPrompt = () => deal('cah-prompts', prompts, 1)[0];
/** A hand of answers. "{random player name}" becomes one of the players. */
export function dealAnswers(n: number, names: string[]): string[] {
  return deal('cah-answers', answers, n).map((a) => (a.special === 'player_name' ? pick(names) : a.text));
}

// Charades.
export interface Charade {
  text: string;
  category: string;
  sips: number;
}
const charades = cards.charades as { text: string; category?: string; level?: string; sips?: number }[];
export function dealCharade(spice: Spice): Charade {
  const pool = charades.filter((c) => levelOk(c.level, spice));
  const c = deal(`charades:${spice}`, pool, 1)[0];
  return { text: c.text, category: cleanCategory(c.category), sips: c.sips ?? DEFAULT_SIPS[(c.level ?? 'mild') as Spice] };
}

// Who Wrote It?
export interface Question {
  text: string;
  category: string;
}
const questions = cards.who_wrote as { text: string; category?: string; level?: string }[];
export function dealQuestion(spice: Spice): Question {
  const q = deal(`who:${spice}`, questions.filter((c) => levelOk(c.level, spice)), 1)[0];
  return { text: q.text, category: cleanCategory(q.category) };
}

// Impostor.
export interface SecretWord {
  category: string;
  word: string;
}
const impostorSets = cards.impostor as { category: string; level?: string; words: string[] }[];
export function dealSecretWord(spice: Spice): SecretWord {
  const set = deal(`impostor:${spice}`, impostorSets.filter((s) => levelOk(s.level, spice)), 1)[0];
  return { category: cleanCategory(set.category), word: pick(set.words) };
}
