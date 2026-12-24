/** Une branche de l'arbre = un titre « ## » du README de coda-katas + son habillage (data/branches.json). */
export interface Branch {
  id: string; // tdd
  source: string; // titre exact dans le README : « T.D.D »
  title: string; // titre affiché
  short?: string; // sur l'arbre, où la place manque
  motif: string; // clé de data/sprites.json › motifs
  badges: [string, string, string]; // Découvrir, Pratiquer, Transmettre
}

/** Métadonnées facultatives d'un kata (data/katas.json). */
export interface KataMeta {
  /** Une ou deux phrases pour donner envie, sans dévoiler la solution. */
  description?: string;
  short?: string;
  languages?: string[];
  parts?: string[];
  /** Anciens titres : une déclaration faite avant un renommage reste reconnue. */
  aliases?: string[];
  /** Un ensemble trop grand pour un seul kata : il devient autant de katas que de parties. */
  split?: { title: string; description?: string; short?: string; episodes?: [number: string, title: string][]; /** Son énoncé, dans le dépôt de l'ensemble. */ path?: string; slides?: string }[];
  /** Un support de cours en ligne. */
  slides?: string;
}

export interface Kata extends Omit<KataMeta, 'split'> {
  id: string; // gilded-rose (nom du dossier sans son numéro)
  branchId: string;
  title: string;
  short: string;
  url: string;
  /** Déclaré par quelqu'un, mais absent de coda-katas : il compte, sans page, cartes ni bourgeon. */
  outside?: true;
  /** Pour une partie d'un ensemble : le dossier et le titre de l'ensemble dans coda-katas, son rang, et ses épisodes. */
  series?: { id: string; title: string; rank: number; count: number; episodes: { name: string; title: string; url: string }[] };
}

export interface Participant {
  login: string;
  name?: string;
  active: boolean;
  since?: string;
}

export interface Card {
  id: string; // stable : kata + question
  question: string; // Markdown inline
  /** Montré avec la question : un bout de code à lire. */
  promptMd?: string;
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

export interface KataRequest {
  number: number;
  login: string;
  date: string; // jour de la déclaration, ou du kata pour un groupe (AAAA-MM-JJ, heure de Paris)
  kataId: string;
  part?: string;
  partners: string[];
  learned?: string;
  codeUrl?: string;
  /** La personne a animé ce kata pour les autres. */
  hosted: boolean;
  status: 'pending' | 'to-review' | 'validated';
  issueUrl: string;
}

/** leaf : première fois · flower : refait un autre jour · fruit : animé. */
export type GrowthKind = 'leaf' | 'flower' | 'fruit';

export interface Growth extends KataRequest {
  n: number; // 1 pour son premier kata, puis 2, 3…
  branchId: string;
  kind: GrowthKind;
  /** Fois précédente sur le même kata, pour l'avant / après. */
  previous?: number;
}

export type Degree = 0 | 1 | 2 | 3;
export type Stage = 'graine' | 'pousse' | 'jeune-plant' | 'arbuste' | 'arbuste-en-fleur' | 'arbre' | 'grand-arbre' | 'arbre-ancien';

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
  /** Niveau du kodama : celui des branches, plus ce que le calendrier de l'Avent lui a donné. */
  stage: Stage;
  /** Niveau que donnent les branches à elles seules. */
  base: Stage;
  practices: number;
  katas: Record<string, 'leaf' | 'flower' | 'fruit'>;
  branches: BranchState[];
  emas: EarnedBadge[]; // id : <branche>-<degré>
}

/** Une édition du calendrier de l'Avent (data/avent.json). Le chapitre 0 est un échauffement : il s'allume, mais ne compte pas. */
export interface Edition {
  /** Son nom parmi les katas : adresse de sa page et de son paquet de cartes. */
  id: string;
  year: number;
  title: string;
  short: string;
  description: string;
  url: string;
  /** Dernier jour pour déclarer (AAAA-MM-JJ). */
  until: string;
  /** Du chapitre 0 au dernier, avec ce qu'on y pratique. */
  chapters: { title: string; theme: string }[];
}

/** Une déclaration du calendrier : plusieurs chapitres d'un coup, souvent après coup. */
export interface AdventRequest extends Pick<KataRequest, 'number' | 'login' | 'date' | 'learned' | 'codeUrl' | 'status' | 'issueUrl'> {
  year: number;
  chapters: number[];
}

/** Ce qu'une personne a fait d'une édition, toutes déclarations validées réunies. */
export interface Advent {
  edition: Edition;
  /** Chapitres faits, dans l'ordre, sans doublon. */
  chapters: number[];
  entries: AdventRequest[];
  /** Jour où le dernier chapitre a été déclaré : la personne est finisher. */
  finished?: string;
}

export interface Person {
  participant: Participant;
  name: string;
  key: string; // login en minuscules
  growth: Growth[];
  requests: KataRequest[];
  advent: Advent[];
  adventRequests: AdventRequest[];
  tree: Tree;
  charms: EarnedBadge[]; // omamori
}
