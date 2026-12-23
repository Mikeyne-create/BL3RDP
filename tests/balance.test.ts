import { expect, it } from 'vitest';
import * as G from '../src/core/game';
/** Joueur gratuit : 4 sessions de 10 min par jour, 3 taps/s à moitié en rythme. */
it('progression gratuite : ni bloquée, ni pliée en un jour', () => {
  let now = new Date(2026, 0, 1, 8).getTime(), seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const s = G.newState(now), reach: Record<number, string> = {};
  for (let day = 1; day <= 30; day++) for (let ses = 0; ses < 4; ses++) {
    now += 6 * 3600e3; G.offline(s, now); G.claimGift(s, now);
    for (let i = 0; i < 1200; i++) {
      now += 500; G.tick(s, 0.5, now);
      for (let k = 0; k < 1.5; k++) G.tap(s, now, k === 0, 5, false);
      for (let n = 0; n < 40; n++) {
        const team = s.team.filter(Boolean) as string[];
        const c = [...team.map(id => ({ id, c: G.heroCost(id, s.heroes[id].level) / G.heroRate(s, id) * s.heroes[id].level })), { id: '', c: G.crystalCost(s.crystal) / s.crystal }].sort((a, b) => a.c - b.c)[0];
        if (!(c.id ? G.levelHero(s, c.id, 1) : G.levelCrystal(s, 1))) break;
      }
      while (s.gems >= 100) G.summon(s, false, rnd);
      if (!s.challenge && G.rate(s, now) * 30 * 1.6 > G.stageHp(s.stage)) G.startChallenge(s);
      if (!reach[s.best]) reach[s.best] = `j${day}.${ses + 1}+${Math.round(i / 120)}min`;
    }
    if (G.runesFor(s.stage) > Math.max(10, s.runes * 0.6) && ses === 3) G.prestige(s);
  }
  console.log(reach, { tours: s.tours, runes: s.runes, heroines: Object.keys(s.heroes).length, pulls: s.pulls });
  const day = (n: number) => +(reach[n]?.match(/^j(\d+)/)?.[1] ?? 99);
  expect(day(5)).toBeLessThanOrEqual(2);
  expect(day(25)).toBeGreaterThanOrEqual(4); expect(day(25)).toBeLessThanOrEqual(25);
}, 60000);
