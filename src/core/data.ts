export type Rarity = 'C' | 'R' | 'E' | 'L';
export type Text = { fr: string; en: string };
export interface Heroine {
  id: string; name: string; rarity: Rarity; kind: Text; instrument: Text; story: Text; outfit: Text;
  /** 8 croches ; chaque valeur est un degré de la gamme, -1 = silence */
  pattern: number[];
}
const t = (fr: string, en: string): Text => ({ fr, en });

export const HEROINES: Heroine[] = [
  { id: 'lyra', name: 'Lyra', rarity: 'C', kind: t('Elfe', 'Elf'), instrument: t('Harpe', 'Harp'), pattern: [0, -1, 2, -1, 4, -1, 2, -1], outfit: t('Robe de printemps', 'Spring gown'),
    story: t("Gardienne de la dernière forêt chantante. Quand le Silence est tombé, sa harpe a continué de vibrer une nuit entière. Elle cherche depuis qui a joué l'autre moitié de la mélodie.", 'Warden of the last singing forest. When the Silence fell, her harp kept humming for a whole night. She has been looking for whoever played the other half of the melody.') },
  { id: 'brynn', name: 'Brynn', rarity: 'C', kind: t('Naine', 'Dwarf'), instrument: t('Tambour', 'Drum'), pattern: [0, -1, -1, 0, 0, -1, -1, -1], outfit: t('Tenue de la guilde', 'Guild regalia'),
    story: t("Maîtresse forgeronne, elle rythmait le travail de trois cents mineurs. Son tambour est taillé dans la porte de sa première forge. Elle refuse toujours d'avouer qu'elle danse très bien.", 'A master smith who set the pace for three hundred miners. Her drum is carved from the door of her first forge. She still refuses to admit she is a very good dancer.') },
  { id: 'maeve', name: 'Maëve', rarity: 'C', kind: t('Sorcière', 'Witch'), instrument: t('Flûte', 'Flute'), pattern: [-1, 4, -1, 3, -1, 2, 3, -1], outfit: t('Cape des brumes', 'Mist cape'),
    story: t("Herboriste des marais, elle siffle pour endormir les feux follets. Elle vend des philtres contre le trac, et reconnaît qu'ils ne contiennent que de la menthe.", 'A marsh herbalist who whistles will-o’-wisps to sleep. She sells potions against stage fright and admits they contain nothing but mint.') },
  { id: 'selene', name: 'Sélène', rarity: 'C', kind: t('Prêtresse', 'Priestess'), instrument: t('Cloches', 'Bells'), pattern: [4, -1, -1, -1, 2, -1, -1, -1], outfit: t('Habit de pleine lune', 'Full moon habit'),
    story: t("Elle sonnait les heures au temple de la Lune. Depuis que les cloches se taisent, elle ne sait plus quand dormir. Elle connaît le nom de chaque étoile, et en a inventé quelques-uns.", 'She rang the hours at the Moon temple. Since the bells fell silent she no longer knows when to sleep. She knows the name of every star, and made a few of them up.') },
  { id: 'nyx', name: 'Nyx', rarity: 'R', kind: t('Démone', 'Demon'), instrument: t('Violon', 'Violin'), pattern: [-1, -1, 3, 4, -1, -1, 2, 1], outfit: t('Bal des ombres', 'Shadow ball'),
    story: t("Elle a gagné son violon en trichant contre un roi des enfers. Il lui réclame une revanche chaque hiver, et elle triche chaque hiver.", 'She won her violin by cheating against a king of the underworld. He demands a rematch every winter, and every winter she cheats again.') },
  { id: 'akane', name: 'Akane', rarity: 'R', kind: t('Kitsune', 'Kitsune'), instrument: t('Shamisen', 'Shamisen'), pattern: [2, -1, 2, 3, -1, 1, -1, -1], outfit: t('Kimono des lanternes', 'Lantern kimono'),
    story: t("Trois siècles d'existence et toujours en retard aux répétitions. Ses flammes dansent au son du shamisen, et brûlent parfois le décor.", 'Three centuries old and still late to rehearsals. Her flames dance to the shamisen, and now and then set fire to the scenery.') },
  { id: 'naia', name: 'Naïa', rarity: 'R', kind: t('Sirène', 'Siren'), instrument: t('Chant', 'Voice'), pattern: [4, -1, -1, 3, -1, -1, 2, -1], outfit: t('Écume et perles', 'Foam and pearls'),
    story: t("Soliste de la cité engloutie, elle a perdu son public quand les courants se sont tus. Elle trouve l'air trop sec et les marins trop bavards.", 'Soloist of the drowned city, she lost her audience when the currents went quiet. She finds the air too dry and sailors too chatty.') },
  { id: 'isolde', name: 'Isolde', rarity: 'R', kind: t('Vampire', 'Vampire'), instrument: t('Orgue', 'Organ'), pattern: [0, -1, -1, -1, 1, -1, -1, -1], outfit: t('Velours de minuit', 'Midnight velvet'),
    story: t("Son orgue occupe quatre étages du château. Elle joue pour couvrir le bruit de la pluie, et prétend que c'est pour impressionner les visiteurs.", 'Her organ fills four floors of the castle. She plays to drown out the rain, and claims it is to impress visitors.') },
  { id: 'zahra', name: 'Zahra', rarity: 'E', kind: t('Djinn', 'Djinn'), instrument: t('Oud', 'Oud'), pattern: [0, 2, -1, 3, 2, -1, 1, -1], outfit: t('Mirage doré', 'Golden mirage'),
    story: t("Elle accorde trois vœux, mais seulement en musique. Le dernier voyageur a demandé la fortune en fa mineur ; il a reçu un excellent chameau.", 'She grants three wishes, but only in song. The last traveller asked for a fortune in F minor; he received an excellent camel.') },
  { id: 'sigrun', name: 'Sigrun', rarity: 'E', kind: t('Valkyrie', 'Valkyrie'), instrument: t('Cor', 'Horn'), pattern: [0, -1, 0, -1, 2, -1, 4, -1], outfit: t('Armure de fête', 'Feast armour'),
    story: t("Son cor annonçait les victoires. Depuis le Silence, plus personne ne sait qui a gagné la dernière bataille, et les deux camps lui écrivent pour se plaindre.", 'Her horn announced victories. Since the Silence nobody knows who won the last battle, and both sides keep writing to her to complain.') },
  { id: 'drakea', name: 'Drakéa', rarity: 'L', kind: t('Dragonne', 'Dragoness'), instrument: t('Luth de braise', 'Ember lute'), pattern: [0, 0, -1, 2, -1, 3, 2, -1], outfit: t('Écailles impériales', 'Imperial scales'),
    story: t("Reine du volcan, elle garde un trésor de partitions rares. Elle a brûlé un royaume pour une fausse note. Elle s'en est excusée, par écrit, et en vers.", 'Queen of the volcano, she guards a hoard of rare scores. She once burned a kingdom over a wrong note. She apologised, in writing, and in verse.') },
  { id: 'seraphine', name: 'Séraphine', rarity: 'L', kind: t('Ange déchue', 'Fallen angel'), instrument: t('Célesta', 'Celesta'), pattern: [4, 3, -1, 2, -1, 4, -1, 1], outfit: t("Aube retrouvée", 'Dawn regained'),
    story: t("Elle a composé la mélodie du monde, puis en a caché la dernière page. Le Silence est né de cette page manquante. Elle est venue la jouer.", 'She composed the melody of the world, then hid its last page. The Silence was born from that missing page. She has come to play it.') },
];
export const HERO: Record<string, Heroine> = Object.fromEntries(HEROINES.map(h => [h.id, h]));

export const RARITY: Record<Rarity, { rate: number; power: number; refund: number; name: Text }> = {
  C: { rate: 0.60, power: 1, refund: 10, name: t('Commune', 'Common') },
  R: { rate: 0.28, power: 1.6, refund: 20, name: t('Rare', 'Rare') },
  E: { rate: 0.10, power: 2.5, refund: 50, name: t('Épique', 'Epic') },
  L: { rate: 0.02, power: 4, refund: 150, name: t('Légendaire', 'Legendary') },
};
export const PITY = 60;
export const SUMMON_COST = 100;
export const SUMMON10_COST = 900;
export const MAX_STARS = 5;

export interface Accord { id: string; pair: [string, string]; name: Text }
export const ACCORDS: Accord[] = [
  { id: 'storm', pair: ['lyra', 'brynn'], name: t('Tempête sylvestre', 'Sylvan storm') },
  { id: 'spring', pair: ['lyra', 'maeve'], name: t('Souffle du printemps', 'Breath of spring') },
  { id: 'tide', pair: ['naia', 'selene'], name: t('Marée sacrée', 'Sacred tide') },
  { id: 'wisps', pair: ['akane', 'maeve'], name: t('Danse des feux follets', 'Will-o’-wisp dance') },
  { id: 'requiem', pair: ['nyx', 'isolde'], name: t('Requiem de sang', 'Blood requiem') },
  { id: 'hammer', pair: ['brynn', 'sigrun'], name: t('Marteau de guerre', 'War hammer') },
  { id: 'desert', pair: ['zahra', 'drakea'], name: t('Désert de braise', 'Ember desert') },
  { id: 'dusk', pair: ['nyx', 'seraphine'], name: t('Crépuscule', 'Twilight') },
  { id: 'ride', pair: ['sigrun', 'drakea'], name: t('Chevauchée ardente', 'Blazing ride') },
  { id: 'judgement', pair: ['selene', 'seraphine'], name: t('Jugement céleste', 'Celestial judgement') },
];

export const REGIONS: { name: Text; guardian: Text; gift: string }[] = [
  { name: t('Forêt figée', 'Frozen forest'), guardian: t('Le Cerf de givre', 'The Frost Stag'), gift: 'brynn' },
  { name: t('Mines muettes', 'Mute mines'), guardian: t('Le Golem sourd', 'The Deaf Golem'), gift: 'naia' },
  { name: t('Cité engloutie', 'Drowned city'), guardian: t('Le Léviathan', 'The Leviathan'), gift: 'akane' },
  { name: t('Volcan éteint', 'Dead volcano'), guardian: t("L'Ombre de cendre", 'The Ash Shade'), gift: 'zahra' },
  { name: t('Palais céleste', 'Celestial palace'), guardian: t('Le Silence', 'The Silence'), gift: 'seraphine' },
];
export const STAGES_PER_REGION = 5;
export const STORY_STAGES = REGIONS.length * STAGES_PER_REGION;
export const PRESTIGE_STAGE = 10;
export const BPM = 100;
