import { Site } from './site.ts';

type Spied = { codamaSon?: AudioContext; notes: number; air?: { loop: boolean; seconds: number; peak: number } };

/** La musique du cache-cache. */
export class Music extends Site {
  get muteButton() { return this.page.getByRole('button', { name: 'Couper le son' }); }
  get unmuteButton() { return this.page.getByRole('button', { name: 'Remettre le son' }); }

  /** S'entend-elle ? `undefined` : aucun son n'a été créé sur la page. */
  state() { return this.page.evaluate(() => (window as unknown as Spied).codamaSon?.state); }

  /** À appeler avant d'ouvrir la page : retient l'air joué et compte les notes, pour `air` et `notes`. */
  async spy() {
    await this.page.addInitScript(() => {
      const startAir = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        Object.assign(window, { air: { loop: this.loop, seconds: this.buffer!.duration, peak: this.buffer!.getChannelData(0).reduce((max, v) => Math.max(max, Math.abs(v)), 0) } });
        return startAir.apply(this, args);
      };
      const startNote = OscillatorNode.prototype.start;
      Object.assign(window, { notes: 0 });
      OscillatorNode.prototype.start = function (...args) {
        if (this.context instanceof AudioContext) (window as unknown as { notes: number }).notes++;
        return startNote.apply(this, args);
      };
    });
  }

  notes() { return this.page.evaluate(() => (window as unknown as Spied).notes); }
  air() { return this.page.evaluate(() => (window as unknown as Spied).air); }
}
