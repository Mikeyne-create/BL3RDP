import { ACCORDS, HERO, HEROINES, MAX_STARS, PITY, PRESTIGE_STAGE, RARITY, REGIONS, STAGES_PER_REGION, STORY_STAGES, SUMMON10_COST, SUMMON_COST, type Accord, type Rarity } from './data';

export interface Owned { level: number; stars: number; outfit: boolean; altOn: boolean }
export interface State {
  v: 1; essence: number; gems: number; crystal: number; stage: number; best: number; runes: number; tours: number;
  heroes: Record<string, Owned>; team: (string | null)[]; pity: number; pulls: number; accords: string[];
  charge: number; spellLeft: number; spell: string | null; boostUntil: number; lastSeen: number; lastGift: string;
  challenge: { hp: number; max: number; left: number } | null;
  spend: { month: string; cents: number; cap: number; nextCap: number | null; nextAt: number };
  starter: boolean; seen: { intro: boolean };
  opts: { lang: 'fr' | 'en'; music: boolean; sfx: boolean; haptics: boolean; country: string };
}

export const SPELL_TIME = 10, SPELL_MULT = 3, CHARGE_TIME = 45, CHALLENGE_TIME = 30, OFFLINE_CAP = 8 * 3600;
const COST_GROWTH = 1.13, STAGE_MULT = 1.7, HP_BASE = 400, HP_GROWTH = 4.5;

export const owned = (level = 1): Owned => ({ level, stars: 0, outfit: false, altOn: false });
export function newState(now: number, lang: 'fr' | 'en' = 'fr'): State {
  return {
    v: 1, essence: 0, gems: 100, crystal: 1, stage: 0, best: 0, runes: 0, tours: 0,
    heroes: { lyra: owned() }, team: ['lyra', null, null, null], pity: 0, pulls: 0, accords: [],
    charge: 0, spellLeft: 0, spell: null, boostUntil: 0, lastSeen: now, lastGift: '', challenge: null,
    spend: { month: '', cents: 0, cap: 3000, nextCap: null, nextAt: 0 }, starter: false, seen: { intro: false },
    opts: { lang, music: true, sfx: true, haptics: true, country: '' },
  };
}

const milestone = (l: number) => 2 ** Math.floor(l / 25);
export const globalMult = (s: State) => STAGE_MULT ** s.stage * (1 + 0.05 * s.runes);
export const activeAccords = (s: State): Accord[] => ACCORDS.filter(a => a.pair.every(p => s.team.includes(p)));

export function heroRate(s: State, id: string): number {
  const h = s.heroes[id];
  return h ? RARITY[HERO[id].rarity].power * h.level * milestone(h.level) * (1 + 0.25 * h.stars) * globalMult(s) : 0;
}
/** Production durable : équipe à 100 %, coulisses à 25 %, +25 % par accord actif. */
export function baseRate(s: State): number {
  let r = 0;
  for (const id in s.heroes) r += heroRate(s, id) * (s.team.includes(id) ? 1 : 0.25);
  return r * (1 + 0.25 * activeAccords(s).length);
}
export const boostMult = (s: State, now: number) => (now < s.boostUntil ? 2 : 1);
export const rate = (s: State, now: number) => baseRate(s) * boostMult(s, now) * (s.spellLeft > 0 ? SPELL_MULT : 1);
export const tapValue = (s: State, now: number) =>
  (s.crystal * milestone(s.crystal) * globalMult(s) + 0.04 * baseRate(s)) * boostMult(s, now) * (s.spellLeft > 0 ? SPELL_MULT : 1);

/** Un tap dans le rythme vaut de x1,5 à x3 selon la série ; hors rythme, il vaut x1, jamais moins. */
export const rhythmMult = (onBeat: boolean, streak: number) => (onBeat ? 1.5 + Math.min(streak, 15) * 0.1 : 1);

function earn(s: State, n: number) {
  s.essence += n;
  if (s.challenge) s.challenge.hp -= n;
}
export function tap(s: State, now: number, onBeat: boolean, streak: number, crit: boolean): number {
  const v = tapValue(s, now) * rhythmMult(onBeat, streak) * (crit ? 5 : 1);
  earn(s, v);
  if (onBeat && activeAccords(s).length && s.spellLeft <= 0) s.charge = Math.min(1, s.charge + 0.012);
  return v;
}

export type GameEvent = { type: 'spell'; accord: Accord } | { type: 'win'; stage: number; gems: number; gift: PullResult | null } | { type: 'lose' };
export function tick(s: State, dt: number, now: number): GameEvent[] {
  const ev: GameEvent[] = [];
  earn(s, rate(s, now) * dt);
  s.lastSeen = now;
  const acc = activeAccords(s);
  if (s.spellLeft > 0) {
    s.spellLeft = Math.max(0, s.spellLeft - dt);
    if (!s.spellLeft) s.spell = null;
  } else if (acc.length) {
    s.charge += dt / CHARGE_TIME;
    if (s.charge >= 1) {
      const a = acc[(acc.findIndex(x => x.id === s.spell) + 1 + s.pulls + Math.floor(now / 1000)) % acc.length];
      s.charge = 0; s.spell = a.id; s.spellLeft = SPELL_TIME;
      ev.push({ type: 'spell', accord: a });
    }
  }
  if (s.challenge) {
    s.challenge.left -= dt;
    if (s.challenge.hp <= 0) ev.push(winStage(s));
    else if (s.challenge.left <= 0) { s.challenge = null; ev.push({ type: 'lose' }); }
  }
  return ev;
}

/** Crédite l'absence, plafonnée à 8 h. Une horloge reculée ne rapporte rien. */
export function offline(s: State, now: number): { seconds: number; gain: number } {
  const seconds = Math.min(OFFLINE_CAP, Math.max(0, (now - s.lastSeen) / 1000));
  const boosted = Math.min(seconds, Math.max(0, (s.boostUntil - s.lastSeen) / 1000));
  const gain = baseRate(s) * (seconds + boosted);
  s.essence += gain; s.lastSeen = now; s.challenge = null;
  return { seconds, gain };
}

export const heroCost = (id: string, level: number) => 12 * RARITY[HERO[id].rarity].power * COST_GROWTH ** (level - 1);
export const crystalCost = (level: number) => 10 * COST_GROWTH ** (level - 1);
/** Coût cumulé de n niveaux, ou du plus grand nombre abordable quand n = 'max'. */
export function bulk(unit: number, essence: number, n: number | 'max'): { n: number; cost: number } {
  const g = COST_GROWTH;
  if (n === 'max') n = Math.max(1, Math.floor(Math.log(1 + (essence * (g - 1)) / unit) / Math.log(g) + 1e-9));
  return { n, cost: (unit * (g ** n - 1)) / (g - 1) };
}
export function levelHero(s: State, id: string, n: number | 'max'): boolean {
  const h = s.heroes[id]; if (!h) return false;
  const b = bulk(heroCost(id, h.level), s.essence, n);
  if (b.cost > s.essence) return false;
  s.essence -= b.cost; h.level += b.n; return true;
}
export function levelCrystal(s: State, n: number | 'max'): boolean {
  const b = bulk(crystalCost(s.crystal), s.essence, n);
  if (b.cost > s.essence) return false;
  s.essence -= b.cost; s.crystal += b.n; return true;
}

export const regionOf = (stage: number) => Math.min(REGIONS.length - 1, Math.floor(stage / STAGES_PER_REGION));
export const isBoss = (stage: number) => stage % STAGES_PER_REGION === STAGES_PER_REGION - 1;
export const stageHp = (stage: number) => HP_BASE * HP_GROWTH ** Math.min(stage, 5) * 3 ** Math.max(0, stage - 5) * (isBoss(stage) ? 1.6 : 1);
export function startChallenge(s: State) {
  if (!s.challenge) { const max = stageHp(s.stage); s.challenge = { hp: max, max, left: CHALLENGE_TIME }; }
}
function winStage(s: State): GameEvent {
  const stage = s.stage, boss = isBoss(stage), first = stage >= s.best;
  s.challenge = null; s.stage++;
  let gems = 0, gift: PullResult | null = null;
  if (first) {
    s.best = s.stage;
    gems = stage >= STORY_STAGES ? 10 : boss ? 60 : 15;
    s.gems += gems;
    if (boss && stage < STORY_STAGES) gift = grant(s, REGIONS[regionOf(stage)].gift);
  }
  return { type: 'win', stage, gems, gift };
}

export const runesFor = (stage: number) => (stage < PRESTIGE_STAGE ? 0 : Math.floor(10 * 1.22 ** (stage - PRESTIGE_STAGE)));
export function prestige(s: State): number {
  const r = runesFor(s.stage); if (!r) return 0;
  s.runes += r; s.tours++; s.gems += 30;
  Object.assign(s, { essence: 0, crystal: 1, stage: 0, challenge: null, charge: 0, spellLeft: 0, spell: null });
  for (const id in s.heroes) s.heroes[id].level = 1;
  return r;
}

export interface PullResult { id: string; rarity: Rarity; isNew: boolean; refund: number }
export function grant(s: State, id: string): PullResult {
  const rarity = HERO[id].rarity, h = s.heroes[id];
  if (!h) {
    s.heroes[id] = owned();
    const free = s.team.indexOf(null); if (free >= 0) { s.team[free] = id; discover(s); }
    return { id, rarity, isNew: true, refund: 0 };
  }
  if (h.stars < MAX_STARS) { h.stars++; return { id, rarity, isNew: false, refund: 0 }; }
  const refund = RARITY[rarity].refund; s.gems += refund;
  return { id, rarity, isNew: false, refund };
}
function roll(s: State, rnd: () => number): PullResult {
  s.pity++; s.pulls++;
  let x = rnd(), rarity: Rarity = 'C';
  if (s.pity >= PITY || x < RARITY.L.rate) rarity = 'L';
  else if ((x -= RARITY.L.rate) < RARITY.E.rate) rarity = 'E';
  else if (x - RARITY.E.rate < RARITY.R.rate) rarity = 'R';
  if (rarity === 'L') s.pity = 0;
  const pool = HEROINES.filter(h => h.rarity === rarity);
  return grant(s, pool[Math.floor(rnd() * pool.length)].id);
}
export function summon(s: State, ten: boolean, rnd: () => number = secureRandom): PullResult[] | null {
  const cost = ten ? SUMMON10_COST : SUMMON_COST;
  if (s.gems < cost) return null;
  s.gems -= cost;
  return Array.from({ length: ten ? 10 : 1 }, () => roll(s, rnd));
}
export const secureRandom = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

/** Place une héroïne ; si elle est déjà dans le chœur, les deux places sont échangées. */
export function setSlot(s: State, slot: number, id: string | null): string[] {
  if (id && !s.heroes[id]) return [];
  const from = id ? s.team.indexOf(id) : -1;
  if (!id && s.team.filter(Boolean).length <= 1) return [];
  if (from >= 0) s.team[from] = s.team[slot];
  s.team[slot] = id;
  return discover(s);
}
export const ACCORD_GEMS = 20;
export function discover(s: State): string[] {
  const fresh = activeAccords(s).filter(a => !s.accords.includes(a.id)).map(a => a.id);
  s.accords.push(...fresh); s.gems += fresh.length * ACCORD_GEMS;
  return fresh;
}

export const dayKey = (now: number) => { const d = new Date(now); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const GIFT_GEMS = 40;
export function claimGift(s: State, now: number): boolean {
  if (s.lastGift === dayKey(now)) return false;
  s.lastGift = dayKey(now); s.gems += GIFT_GEMS; return true;
}
export function addBoost(s: State, now: number) {
  s.boostUntil = Math.min(now + 4 * 3600e3, Math.max(now, s.boostUntil) + 3600e3);
}

export const SAVE_KEY = 'choeur-des-runes';
export function parseSave(raw: string | null, now: number, lang: 'fr' | 'en'): State {
  const base = newState(now, lang);
  try {
    const d = JSON.parse(raw ?? 'null');
    if (!d || d.v !== 1) return base;
    const s: State = { ...base, ...d, spend: { ...base.spend, ...d.spend }, opts: { ...base.opts, ...d.opts }, seen: { ...base.seen, ...d.seen }, challenge: null };
    for (const k of ['essence', 'gems', 'crystal', 'stage', 'best', 'runes', 'lastSeen'] as const) if (!Number.isFinite(s[k]) || s[k] < 0) s[k] = base[k];
    s.heroes = Object.fromEntries(Object.entries(s.heroes).filter(([id, h]) => HERO[id] && Number.isFinite(h?.level)).map(([id, h]) => [id, { ...owned(), ...h }]));
    if (!s.heroes.lyra) s.heroes.lyra = owned();
    s.team = [0, 1, 2, 3].map(i => (s.heroes[s.team[i]!] ? s.team[i] : null));
    if (!s.team.some(Boolean)) s.team[0] = 'lyra';
    return s;
  } catch { return base; }
}
