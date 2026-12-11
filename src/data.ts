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
  let level = pickLevel(spice);
  // A pile with no cards at this level (Most Likely To has no unhinged ones): step down to the next level that has some.
  while (!pools[kind].some((c) => c.level === level) && level !== 'mild') level = LEVELS[LEVELS.indexOf(level) - 1];
  if (!pools[kind].some((c) => c.level === level)) level = pools[kind][0].level;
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
