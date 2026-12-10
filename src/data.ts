// All card text comes from content/cards.json. Nothing here invents cards.
import cards from '../content/cards.json';

export type Spice = 'mild' | 'spicy' | 'unhinged';
export type TodKind = 'truth' | 'dare';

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

const pools: Record<TodKind, Card[]> = {
  truth: asCards(cards.truth),
  dare: asCards(cards.dare),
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

export function drawTod(kind: TodKind, spice: Spice): Card {
  let level = pickLevel(spice);
  if (!pools[kind].some((c) => c.level === level)) level = 'mild';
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
