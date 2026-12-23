import { grant, type PullResult, type State } from './game';

export interface Product { id: string; cents: number; gems: number; starter?: boolean }
export const PRODUCTS: Product[] = [
  { id: 'starter_pack', cents: 299, gems: 400, starter: true },
  { id: 'gems_80', cents: 99, gems: 80 },
  { id: 'gems_500', cents: 499, gems: 500 },
  { id: 'gems_1200', cents: 999, gems: 1200 },
  { id: 'gems_2600', cents: 1999, gems: 2600 },
];
export const OUTFIT_GEMS = 300;
/** Sigrun est offerte dans le pack : contenu connu d'avance, sans hasard. */
export const STARTER_HERO = 'sigrun';
export const CAPS = [0, 1000, 3000, 5000, 10000];

/**
 * Les gemmes payantes servent aux invocations aléatoires : aucune vente là où les
 * lootbox payantes sont interdites. Pays inconnu = vente bloquée, par prudence.
 */
const PAID_LOOT_BANNED = ['BE'];
export const canSellGems = (country: string) => /^[A-Z]{2}$/.test(country) && !PAID_LOOT_BANNED.includes(country);

export const monthKey = (now: number) => { const d = new Date(now); return `${d.getFullYear()}-${d.getMonth() + 1}`; };
export function syncSpend(s: State, now: number) {
  if (s.spend.nextCap !== null && now >= s.spend.nextAt) { s.spend.cap = s.spend.nextCap; s.spend.nextCap = null; }
  if (s.spend.month !== monthKey(now)) { s.spend.month = monthKey(now); s.spend.cents = 0; }
}
/** Baisser le plafond est immédiat ; l'augmenter prend 24 h. */
export function setCap(s: State, cents: number, now: number) {
  syncSpend(s, now);
  if (cents <= s.spend.cap) { s.spend.cap = cents; s.spend.nextCap = null; }
  else { s.spend.nextCap = cents; s.spend.nextAt = now + 24 * 3600e3; }
}
export type Refusal = 'country' | 'cap' | 'owned';
export function checkPurchase(s: State, p: Product, country: string, now: number): Refusal | null {
  syncSpend(s, now);
  if (!canSellGems(country)) return 'country';
  if (p.starter && s.starter) return 'owned';
  return s.spend.cents + p.cents > s.spend.cap ? 'cap' : null;
}
/** À n'appeler qu'après confirmation du paiement. */
export function deliver(s: State, p: Product, now: number): PullResult | null {
  syncSpend(s, now);
  s.spend.cents += p.cents; s.gems += p.gems;
  if (!p.starter) return null;
  s.starter = true; return grant(s, STARTER_HERO);
}
export function buyOutfit(s: State, id: string): boolean {
  const h = s.heroes[id];
  if (!h || h.outfit || s.gems < OUTFIT_GEMS) return false;
  s.gems -= OUTFIT_GEMS; h.outfit = h.altOn = true; return true;
}
