/** Une branche de l'arbre = un titre « ## » du README de coda-katas + son habillage (data/branches.json). */
export interface Branch {
  id: string; // tdd
  source: string; // titre exact dans le README : « T.D.D »
  title: string; // titre affiché
  motif: string; // clé de data/sprites.json › motifs
  badges: [string, string, string]; // Découvrir, Pratiquer, Transmettre
}

export interface HiddenBadge {
  id: string;
  name: string;
  condition: string;
}

/** Métadonnées facultatives d'un kata (data/katas.json). */
export interface KataMeta {
  short?: string;
  languages?: string[];
  parts?: string[];
  /** Anciens titres : une déclaration faite avant un renommage reste reconnue. */
  aliases?: string[];
  hidden?: HiddenBadge;
}

export interface Kata extends KataMeta {
  id: string; // gilded-rose (nom du dossier sans son numéro)
  branchId: string;
  title: string;
  short: string;
  url: string;
}

export interface Participant {
  login: string;
  name?: string;
  promo: string;
  active: boolean;
  since?: string;
}

export interface MirrorConfig {
  kata: string;
  extensions: number;
}

export type CardSection = 'avant' | 'apres';

export interface Card {
  id: string; // stable : kata + question
  section: CardSection;
  question: string; // Markdown inline
  answerMd: string;
  tip?: string; // Markdown inline
}

export interface Deck {
  kataId: string;
  title: string;
  cards: Card[];
}

/** Issue GitHub, réduite à ce dont le calcul a besoin. */
export interface Issue {
  number: number;
  url: string;
  author: string;
  state: 'open' | 'closed';
  labels: string[];
  body: string;
  createdAt: string;
  closedAt?: string;
}

export interface MirrorRun {
  rulesReached?: number;
  tests?: number;
  commits?: number;
  code?: string;
  codeLanguage?: string;
  wouldNotDoAgain?: string;
}

export interface KataRequest {
  number: number;
  login: string;
  date: string; // jour de la déclaration (AAAA-MM-JJ, heure de Paris)
  kataId: string;
  part?: string;
  language?: string;
  partners: string[];
  gestures: string[]; // identifiants de badges de geste
  learned?: string;
  codeUrl?: string;
  promo?: string;
  hidden: boolean;
  /** La personne a animé ce kata pour les autres. */
  hosted: boolean;
  mirror?: MirrorRun;
  status: 'pending' | 'to-review' | 'validated';
  issueUrl: string;
}

/** leaf : première fois · flower : refait autrement · fruit : animé · again : repris à l'identique (compte pour les degrés). */
export type GrowthKind = 'leaf' | 'flower' | 'fruit' | 'again';

export interface Growth extends KataRequest {
  n: number; // 1 pour son premier kata, puis 2, 3…
  branchId: string;
  kind: GrowthKind;
  /** Fois précédente sur le même kata, pour l'avant / après. */
  previous?: number;
}

export type Degree = 0 | 1 | 2 | 3;
export type Stage = 'graine' | 'pousse' | 'arbuste' | 'arbre' | 'grand-arbre';

export interface BranchState {
  branch: Branch;
  degree: Degree;
  practices: number;
  flowers: number;
  fruits: number;
  /** Katas pratiqués, dans l'ordre où ils ont poussé. */
  done: string[];
  todo: string[];
}

export interface EarnedBadge {
  id: string;
  date: string;
}

export interface Tree {
  stage: Stage;
  practices: number;
  katas: Record<string, 'leaf' | 'flower' | 'fruit'>;
  branches: BranchState[];
  emas: EarnedBadge[]; // id : <branche>-<degré>
}

export interface Person {
  participant: Participant;
  name: string;
  key: string; // login en minuscules
  growth: Growth[];
  requests: KataRequest[];
  tree: Tree;
  charms: EarnedBadge[]; // omamori de geste
  hidden: EarnedBadge[];
}
