import type { Card, Deck } from '../types.ts';
import { slugify } from '../text.ts';

export class FlashcardsError extends Error {}

/**
 * Un paquet = un fichier data/flashcards/<kata>.md :
 *   # Titre · ### Question · réponse en Markdown · « > 💡 astuce » en dernière ligne.
 * Une ligne « --- » coupe la carte en deux : ce qui est au-dessus se lit avec la question, le reste est la réponse.
 * Lève FlashcardsError avec le fichier et la ligne (FC-03).
 */
export function parseDeck(kataId: string, markdown: string, file = `${kataId}.md`): Deck {
  const cards: Card[] = [];
  let title: string | undefined;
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
    let fenced = false;
    const cut = body.findIndex((text) => {
      if (text.startsWith('```')) fenced = !fenced;
      return !fenced && text.trim() === '---';
    });
    const promptMd = body.slice(0, Math.max(0, cut)).join('\n').trim();
    const answerMd = body.slice(cut + 1).join('\n').trim();
    if (!answerMd) fail(card.line, `la carte « ${card.question} » n'a pas de réponse`);
    // L'identifiant ne dépend pas de la position : réordonner un paquet garde les révisions (FC-07).
    const id = `${kataId}:${slugify(card.question)}`;
    if (cards.some((c) => c.id === id)) fail(card.line, `la question « ${card.question} » est en double`);
    cards.push({ id, question: card.question, ...(promptMd ? { promptMd } : {}), answerMd, ...(tip ? { tip } : {}) });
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
      fail(line, `un paquet n'a pas de section : retirer « ## ${value} », ou écrire « ### » pour une carte`);
    } else {
      card = { question: value, line, body: [] };
    }
  });
  closeCard();
  if (!title) fail(1, 'le titre « # Nom du kata » est manquant');
  if (!cards.length) fail(1, 'le paquet est vide');
  return { kataId, title: title!, cards };
}
