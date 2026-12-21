export const list = (s: string) => s.split("|");
export const styles = list(
  "Classique|Fruit humanoïde|Laqué|Expressif|Cinéma|Verre|Holographique|Fruit liquide|Diamant|Cristal taillé|Fruit stylisé|Oiseaux|Cristal Pop|Cafards élégants|Humain 3D Premium|Humain réaliste|Bubble Tea|Tasse|Cat Drama|Dog Society|Rabbit Luxury|Mini World|Capybara Society|Plush Universe|Crochet World|Jelly Pop|Cloud Soft|Chrome Liquid|Porcelaine Couture|ClayMotion|PaperCraft|Anime cinématique|Comic 2.5D|Found Footage IA|Reality Cam|Neon Noir|Retro Cam|Ocean Society|Alien Society|Fantasy Creatures",
);
export const featured = [0, 18, 31, 10, 20, 9];
export const art = list(
  "Fruit anthropomorphe, peau texturée, couronne végétale, cinéma 3D chaleureux|Morphologie humaine, nuances fruitées|Vernis brillant, reflets contrôlés|Expressions amplifiées, yeux larges|Grain fin et profondeur de champ|Verre transparent, réfraction physique|Reflets irisés changeants|Liquid physics: the liquid inside each glass head moves like real water, its surface remaining approximately level with the ground, rippling during movement and returning to its original resting level without spilling.|Facettes précieuses, éclats blancs|Géométrie minérale, arêtes nettes|Fruits stylisés, volumes arrondis, couleurs vives|Plumage détaillé et silhouettes élancées|Cristal coloré et accents pop|Carapaces irisées et mode parisienne|Personnages 3D, textures fines, éclairage cinéma|Peau naturelle, proportions réalistes|Tête de thé translucide avec perles|Tête de tasse émaillée|Chats anthropomorphes, pelage fin et regards intenses|Chiens habillés, pelage doux|Lapins en haute couture pastel|Animaux miniatures, macro et bokeh|Capybaras élégants et placides|Peluche cousue, douceur diffuse|Laine au crochet, mailles visibles|Gelée translucide, silhouette stable|Volumes cotonneux, lumière douce|Métal miroir fluide|Céramique fine, motifs peints|Pâte modelée, empreintes visibles|Papier découpé en couches|Anime 2D, ombres nettes et décors peints|Encrage épais, trames et relief|Caméra amateur portée|Télé-réalité, zooms et recadrages spontanés|Contrastes nocturnes cyan et magenta|Grain argentique et couleurs passées|Faune marine élégante, reflets aquatiques|Extraterrestres bioluminescents|Créatures fantastiques, détails organiques",
);
export const worlds = list(
  "Conte royal|Conte du désert|Football|Transformation|École et jeunesse|Famille et mariage|Métiers et boutiques|Scène et célébrité|Quartier et village|Parent disparu|Couple|Règle du monde|Villa des célibataires|Colocation impossible|Mariage sous tension|Entreprise familiale|Influenceurs fictifs|Groupe de discussion|Restaurant prestigieux|Maison de luxe|Hôtel mystérieux|Quartier résidentiel|Tribunal moral|Retrouvailles|Union imposée|Famille recomposée|Monde sans mensonge|Monde à points|Monde des souvenirs|Monde des doubles|Dernier message|Maison du futur|École de talents|Mode et couture|Vacances entre amis|Retour dans le passé|Bureau des secondes chances",
);
export const formats = list(
  "Micro-drama|POV|Confessionnal|Reality Drama|Faux documentaire|Enquête|Double point de vue|Brainrot narratif|Storytime|Boucle temporelle|Compétition|Justice sociale|Histoire silencieuse|Univers parallèle|Anthologie",
);
export const hooks = list(
  "Accusation directe|Contradiction impossible|Secret découvert|Compte à rebours|Injustice immédiate|Règle du monde|Conséquence avant la cause|Objet mystérieux|Question intime|Humiliation sociale|Silence troublant|Double identité|Confession|Choix impossible|Détail visuel anormal",
);
export const endings = list(
    "Résolution complète|Cliffhanger mérité|Retournement|Revanche|Boucle|Dilemme|Émotion|Absurde",
  ),
  rewatch = list(
    "Indice précoce|Double sens|Boucle visuelle|Changement de point de vue|Détail de continuité|Boucle sonore",
  );
export const durations = {
  STANDARD: 78,
  FLASH: 12,
  LOOP: 20,
  SHORT: 30,
  EXPRESS: 50,
  REWARDS: 75,
  PREMIUM: 105,
  SAGA: 150,
  AUTO: 78,
};
export const defaults = {
  idea: "",
  title: "",
  style: 0,
  duration: "STANDARD",
  seconds: 78,
  tone: "Adaptatif",
  count: 2,
  end: "Auto",
  world: "Auto",
  format: formats[0],
  camera: "Cinéma naturel",
  platform: "TikTok",
  hook: "Auto",
  loop: rewatch[0],
  audience: "France · 25 à 35 ans",
  notes: "",
  place: "",
  palette: "",
  series: "",
  limit: 4000,
};
export const pad = (i: number) => String(i).padStart(2, "0");
export type Settings = typeof defaults & { design?: string; name?: string };
export type Plot = {
  title: string;
  pitch: string;
  hook: string;
  twist: string;
  world: string;
  end: string;
  beats?: string[];
  lines?: string[];
};
export type Actor = {
  name: string;
  look: string;
  voice: string;
  locked?: boolean;
  sheet?: string;
};
export type Scene = {
  id: string;
  action: string;
  line: string;
  who: number;
  seconds: number;
  mode: string;
  camera: string;
  intensity: number;
  locked?: boolean;
  image?: string;
  video?: string;
  transition: string;
};
export type Project = {
  id: string;
  title: string;
  config: Settings;
  version: string;
  updated: number;
  plots: Plot[];
  plot?: Plot;
  actors: Actor[];
  scenes: Scene[];
  hooks: string[];
  continuity: string;
  post: string;
  done: number[];
  overlap: number;
  archived?: boolean;
  published?: boolean;
  step: number;
  ratings?: number[];
};
export function clips(target: number) {
  if (target === 78) return [6, 6, 6, 6, 10, 6, 10, 6, 10, 6, 6];
  const a: number[][] = [[]];
  for (let i = 1; i <= target; i++) {
    for (const n of [6, 10, 15])
      if (a[i - n]) {
        a[i] = [...a[i - n], n];
        break;
      }
  }
  return (
    a[target] ||
    ([...Array(Math.floor(target / 10)).fill(10), target % 10] as number[])
  );
}
export function timing(s: { seconds: number }[], overlap: number) {
  const raw = s.reduce((a, b) => a + b.seconds, 0);
  return { raw, final: raw - Math.max(0, s.length - 1) * overlap };
}
export const ratio = (a: string, b: string) =>
  a !== "" && +b > 0 && Number.isFinite(+a)
    ? ((+a / +b) * 100).toFixed(1) + " %"
    : "—";

export const criteria = list(
  "Hook et première image|Compréhension immédiate|Promesse narrative|Progression|Émotion|Originalité|Dialogues|Identité visuelle|Revisionnage|Conclusion|Faisabilité technique|Adaptation au public",
);
export const weights = [15, 10, 10, 10, 10, 10, 10, 5, 5, 5, 5, 5];
export function score(r: number[] = []) {
  const total = weights.reduce(
    (sum, w, i) => sum + Math.min(w, Math.max(0, r[i] || 0)),
    0,
  );
  return (
    total +
    " / 100 · " +
    (total >= 90
      ? "Très solide"
      : total >= 80
        ? "Ajustements mineurs"
        : total >= 70
          ? "Révision recommandée"
          : "Reconstruction recommandée")
  );
}
