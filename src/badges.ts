/** Badges de geste (omamori). `option` : libellé coché dans le formulaire ; sans option, le badge est calculé. */
export interface Gesture {
  id: string;
  name: string;
  condition: string;
  option?: string;
  /** Ce geste est aussi une contrainte : il fait fleurir un kata déjà connu. */
  constraint?: boolean;
}

export const GESTURES: Gesture[] = [
  { id: 'petits-pas', name: 'Petits pas', condition: 'Un commit à chaque test vert', option: 'Petits pas', constraint: true },
  { id: 'page-blanche', name: 'Page blanche', condition: 'Tout effacer et recommencer', option: 'Page blanche' },
  { id: 'polyglotte', name: 'Polyglotte', condition: 'Le même kata en 2 langages' },
  { id: 'mains-libres', name: 'Mains libres', condition: 'Une séance sans souris', option: 'Sans souris', constraint: true },
  { id: 'sans-else', name: 'Sans else', condition: 'Un kata sans aucun else', option: 'Sans else', constraint: true },
  { id: 'ping-pong', name: 'Ping-pong', condition: "L'un teste, l'autre code", option: 'Ping-pong' },
  { id: 'dix-binomes', name: 'Dix binômes', condition: '10 partenaires différents' },
  { id: 'passeur', name: 'Passeur', condition: 'Aider une première séance' },
  { id: 'miroir', name: 'Miroir', condition: '2 éditions du kata miroir' },
];

export const DEGREES = ['À ouvrir', 'Découvrir', 'Pratiquer', 'Transmettre'] as const;
