import type { Card, CardSection, Deck } from '../types.ts';
import { slugify } from '../text.ts';

export class FlashcardsError extends Error {}

const SECTIONS: Record<string, CardSection> = { avant: 'avant', apres: 'apres' };

/**
 * Un paquet = un fichier data/flashcards/<kata>.md :
 *   # Titre · ## Avant / ## Après · ### Question · réponse en Markdown · « > 💡 astuce » en dernière ligne.
 * Lève FlashcardsError avec le fichier et la ligne (FC-03).
 */
export function parseDeck(kataId: string, markdown: string, file = `${kataId}.md`): Deck {
  const cards: Card[] = [];
  const sections = new Map<CardSection, number>();
  let title: string | undefined;
  let section: CardSection | undefined;
  let card: { question: string; line: number; body: string[] } | undefined;
  let inFence = false;
  const fail = (line: number, message: string): never => {
    throw new FlashcardsError(`${file}, ligne ${line} : ${message}`);
  };

  const closeCard = () => {
    if (!card) return;
    const body = [...card.body];
    while (body.length && !body.at(-1)!.trim()) body.pop();
    const tip = body.at(-1)?.match(/^>\s*💡\s*(.+)$/u)?.[1]?.trim();
    if (tip) body.pop();
    const answerMd = body.join('\n').trim();
    if (!answerMd) fail(card.line, `la carte « ${card.question} » n'a pas de réponse`);
    // L'identifiant ne dépend pas de la position : réordonner un paquet garde les révisions (FC-07).
    const id = `${kataId}:${slugify(card.question)}`;
    if (cards.some((c) => c.id === id)) fail(card.line, `la question « ${card.question} » est en double`);
    cards.push({ id, section: section!, question: card.question, answerMd, ...(tip ? { tip } : {}) });
    card = undefined;
  };

  markdown.split(/\r?\n/).forEach((text, index) => {
    const line = index + 1;
    if (text.trim().startsWith('```')) inFence = !inFence;
    const heading = inFence ? null : text.match(/^(#{1,3}) (.+)$/);
    if (!heading) {
      if (card) card.body.push(text);
      else if (text.trim()) fail(line, 'texte en dehors d\'une carte');
      return;
    }
    const value = heading[2]!.trim();
    closeCard();
    if (heading[1] === '#') {
      if (title) fail(line, 'un paquet n\'a qu\'un seul titre « # »');
      title = value;
    } else if (heading[1] === '##') {
      const next = SECTIONS[slugify(value)];
      if (!next) return fail(line, `section « ${value} » inconnue (attendu : Avant ou Après)`);
      if (sections.has(next)) fail(line, `la section « ${value} » apparaît deux fois`);
      section = next;
      sections.set(next, line);
    } else {
      if (!section) fail(line, `la carte « ${value} » doit être dans « ## Avant » ou « ## Après »`);
      card = { question: value, line, body: [] };
    }
  });
  closeCard();
  if (!title) fail(1, 'le titre « # Nom du kata » est manquant');
  for (const [name, label] of [['avant', 'Avant'], ['apres', 'Après']] as const) {
    if (!sections.has(name)) fail(1, `la section « ## ${label} » est manquante`);
    if (!cards.some((c) => c.section === name)) fail(sections.get(name)!, `la section « ${label} » est vide`);
  }
  return { kataId, title: title!, cards };
}
