import type { Locator } from '@playwright/test';
import { Site } from './site.ts';

/** Un paquet de cartes : sur la page d'un kata, ou sur celle des flashcards avec ses thématiques. */
export class CardsPage extends Site {
  async openKata(kata: string) { await this.goto(`/katas/${kata}/`); }
  async openTopics(topic?: string) { await this.goto(`/flashcards/${topic ? `#${topic}` : ''}`); }

  get position() { return this.page.locator('[data-position]'); }
  get score() { return this.page.locator('[data-score]'); }
  get visibleCard() { return this.page.locator('[data-card]:visible'); }
  get visibleQuestion() { return this.visibleCard.locator('h3'); }
  get answerButton() { return this.page.getByRole('button', { name: 'Voir la réponse' }); }
  get knewButton() { return this.page.getByRole('button', { name: 'Je savais' }); }
  get againButton() { return this.page.getByRole('button', { name: 'À revoir' }); }

  get topicButtons() { return this.page.locator('[data-topic-pick]'); }
  get pressedTopics() { return this.page.locator('[data-topic-pick][aria-pressed=true]'); }
  topicButton(topic: string) { return this.page.locator(`[data-topic-pick="${topic}"]`); }
  async topicOf(button: Locator) { return (await button.getAttribute('data-topic-pick'))!; }
  topic(topic: string) { return this.page.locator(`[data-topic="${topic}"]`); }
  cardsOf(topic: string) { return this.topic(topic).locator('[data-card]'); }
  visibleCardOf(topic: string) { return this.topic(topic).locator('[data-card]:visible'); }

  /** Le fichier d'une thématique ne répond pas. */
  async failTopic(topic: string) { await this.page.route(`**/flashcards/${topic}.json`, (r) => r.abort()); }

  /** Les cartes chargées qui feraient défiler la page en largeur, réponse affichée. */
  wideCards() {
    return this.page.locator('[data-card]').evaluateAll((cards) => cards.filter((card) => {
      const all = [card, ...card.querySelectorAll('[data-answer]')] as HTMLElement[];
      const before = all.map((n) => n.hidden);
      all.forEach((n) => { n.hidden = false; });
      const over = document.documentElement.scrollWidth > innerWidth;
      all.forEach((n, i) => { n.hidden = before[i]!; });
      return over;
    }).map((card) => (card as HTMLElement).dataset.card!));
  }
}
