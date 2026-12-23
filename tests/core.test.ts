import { describe, expect, it } from 'vitest';
import { ACCORDS, HERO, HEROINES, PITY, RARITY, REGIONS } from '../src/core/data';
import * as G from '../src/core/game';
import * as S from '../src/core/shop';
const T0 = new Date(2026, 5, 15, 12).getTime();
const seeded = (a = 1) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };

describe('données', () => {
  it('probabilités = 100 %, références valides, chaque héroïne a un accord', () => {
    expect(Object.values(RARITY).reduce((a, r) => a + r.rate, 0)).toBeCloseTo(1);
    for (const a of ACCORDS) for (const p of a.pair) expect(HERO[p]).toBeTruthy();
    for (const r of REGIONS) expect(HERO[r.gift]).toBeTruthy();
    for (const h of HEROINES) { expect(h.pattern).toHaveLength(8); expect(ACCORDS.some(a => a.pair.includes(h.id))).toBe(true); }
  });
});
describe('économie', () => {
  it('un tap hors rythme ne pénalise jamais', () => {
    expect(G.rhythmMult(false, 9)).toBe(1); expect(G.rhythmMult(true, 0)).toBe(1.5); expect(G.rhythmMult(true, 99)).toBe(3);
  });
  it('achat groupé : max est abordable et maximal, même coût que l’unitaire', () => {
    const b = G.bulk(10, 1000, 'max');
    expect(b.cost).toBeLessThanOrEqual(1000); expect(G.bulk(10, 0, b.n + 1).cost).toBeGreaterThan(1000);
    expect(G.bulk(G.crystalCost(1), 0, 3).cost).toBeCloseTo(G.crystalCost(1) + G.crystalCost(2) + G.crystalCost(3));
  });
  it('refuse un niveau trop cher', () => { const s = G.newState(T0); expect(G.levelHero(s, 'lyra', 1)).toBe(false); expect(s.heroes.lyra.level).toBe(1); });
  it('hors ligne : plafonné, horloge reculée = 0, bonus partiel', () => {
    const s = G.newState(T0); expect(G.offline(s, T0 + 1e9).seconds).toBe(G.OFFLINE_CAP);
    const p = G.newState(T0); expect(G.offline(p, T0 - 5e6).gain).toBe(0);
    const b = G.newState(T0); b.boostUntil = T0 + 1800e3; expect(G.offline(b, T0 + 3600e3).gain).toBeCloseTo(5400);
  });
});
describe('accords', () => {
  it('découverte payée une seule fois, le sort se déclenche seul', () => {
    const s = G.newState(T0); G.grant(s, 'brynn'); expect(s.gems).toBe(120);
    G.setSlot(s, 1, null); G.setSlot(s, 1, 'brynn'); expect(s.gems).toBe(120);
    let e: G.GameEvent[] = []; for (let i = 0; i < 460; i++) e.push(...G.tick(s, 0.1, T0));
    expect(e.some(x => x.type === 'spell')).toBe(true); expect(s.spellLeft).toBeGreaterThan(0);
  });
  it('échange de places sans doublon, chœur jamais vide', () => {
    const s = G.newState(T0); G.grant(s, 'brynn'); G.setSlot(s, 0, 'brynn');
    expect(s.team).toEqual(['brynn', 'lyra', null, null]);
    G.setSlot(s, 0, null); G.setSlot(s, 1, null); expect(s.team.filter(Boolean)).toHaveLength(1);
  });
});
describe('gardiens et renaissance', () => {
  it('récompense de première victoire uniquement', () => {
    const s = G.newState(T0); G.startChallenge(s); s.challenge!.hp = 0; G.tick(s, 0.1, T0);
    expect(s.stage).toBe(1); expect(s.gems).toBe(115);
    s.stage = 0; G.startChallenge(s); s.challenge!.hp = 0; G.tick(s, 0.1, T0); expect(s.gems).toBe(115);
  });
  it('échec sans perte', () => {
    const s = G.newState(T0); G.startChallenge(s); s.challenge!.hp = 1e9; s.challenge!.left = 0.05;
    expect(G.tick(s, 0.1, T0)[0].type).toBe('lose'); expect(s.stage).toBe(0);
  });
  it('la renaissance garde la collection', () => {
    const s = G.newState(T0); expect(G.prestige(s)).toBe(0);
    s.stage = s.best = 12; s.heroes.lyra = { level: 80, stars: 3, outfit: true, altOn: true };
    expect(G.prestige(s)).toBeGreaterThan(0); expect(s.heroes.lyra).toEqual({ level: 1, stars: 3, outfit: true, altOn: true }); expect(s.best).toBe(12);
  });
});
describe('invocations', () => {
  it('garantie : légendaire au 60e tirage au plus tard', () => {
    const s = G.newState(T0); s.gems = 1e6; let last = 0;
    for (let i = 1; i <= PITY; i++) if (G.summon(s, false, () => 0.99)![0].rarity === 'L') last = i;
    expect(last).toBe(PITY); expect(s.pity).toBe(0);
  });
  it('les tirages respectent les chances affichées', () => {
    const s = G.newState(T0), rnd = seeded(), n: Record<string, number> = { C: 0, R: 0, E: 0, L: 0 }, N = 60000;
    for (let i = 0; i < N; i++) { s.gems = 100; s.pity = 0; n[G.summon(s, false, rnd)![0].rarity]++; }
    for (const r of ['C', 'R', 'E', 'L'] as const) expect(Math.abs(n[r] / N - RARITY[r].rate)).toBeLessThan(0.007);
  });
  it('refus sans gemmes ; doublon au maximum = gemmes', () => {
    const s = G.newState(T0); s.gems = 99; expect(G.summon(s, false)).toBeNull(); expect(s.gems).toBe(99);
    s.heroes.lyra.stars = 5; expect(G.grant(s, 'lyra').refund).toBe(10); expect(s.gems).toBe(109);
  });
});
describe('boutique', () => {
  it('Belgique et pays inconnu bloqués', () => { expect(S.canSellGems('BE')).toBe(false); expect(S.canSellGems('')).toBe(false); expect(S.canSellGems('FR')).toBe(true); });
  it('plafond : baisse immédiate, hausse après 24 h, remise à zéro mensuelle', () => {
    const s = G.newState(T0), p = S.PRODUCTS.find(x => x.id === 'gems_500')!;
    S.setCap(s, 1000, T0); expect(S.checkPurchase(s, p, 'FR', T0)).toBeNull(); S.deliver(s, p, T0); S.deliver(s, p, T0);
    expect(S.checkPurchase(s, p, 'FR', T0)).toBe('cap');
    S.setCap(s, 5000, T0); expect(S.checkPurchase(s, p, 'FR', T0)).toBe('cap'); expect(S.checkPurchase(s, p, 'FR', T0 + 864e5)).toBeNull();
    S.syncSpend(s, new Date(2026, 6, 2).getTime()); expect(s.spend.cents).toBe(0);
  });
  it('pack de départ unique', () => { const s = G.newState(T0), p = S.PRODUCTS[0]; expect(S.deliver(s, p, T0)!.id).toBe('sigrun'); expect(S.checkPurchase(s, p, 'FR', T0)).toBe('owned'); });
});
describe('sauvegarde', () => {
  it('aller-retour et données abîmées', () => {
    const s = G.newState(T0); G.grant(s, 'nyx'); expect(G.parseSave(JSON.stringify(s), T0, 'fr')).toEqual(s);
    expect(G.parseSave('{oops', T0, 'fr').heroes.lyra).toBeTruthy();
    const bad = G.parseSave(JSON.stringify({ v: 1, essence: null, heroes: { zz: {} }, team: ['zz'] }), T0, 'fr');
    expect(bad.essence).toBe(0); expect(bad.team[0]).toBe('lyra');
  });
});
