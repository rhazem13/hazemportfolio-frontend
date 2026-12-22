import { Injectable, computed, signal } from '@angular/core';
import type { StageName, TownScene } from './scene';
import { EngineId, SHIFT, Town } from './town';

const LETTER = ['A', 'B'];
const BEST = 'engine-shift-best';

/** Connects the page to the toy town. The town keeps running without 3D, so the controls always work. */
@Injectable({ providedIn: 'root' })
export class World {
  readonly back = signal(true);
  readonly engines = signal<readonly [boolean, boolean]>([true, true]);
  readonly riders = signal<readonly [number, number]>([6, 6]);
  readonly waiting = signal(0);
  readonly moved = signal(0);
  readonly lastEngine = signal<EngineId | null>(null);
  readonly picked = signal<number | null>(null);
  readonly name = signal('');
  readonly live = signal(false);
  /** The shift: a timed game about keeping both engines from overheating. */
  readonly playing = signal(false);
  readonly finished = signal(false);
  readonly left = signal(SHIFT);
  readonly served = signal(0);
  readonly best = signal(0);
  readonly heat = signal<readonly [number, number]>([0, 0]);
  readonly broken = signal<readonly [boolean, boolean]>([false, false]);
  /** False when motion is unwelcome: the switches still work, the timed game does not run. */
  readonly canPlay = signal(true);
  private record = false;
  private ended = -Infinity;

  readonly status = computed(() => {
    const on = this.engines(), last = this.lastEngine();
    if (this.playing()) return this.advice();
    if (this.finished()) {
      return `Shift over. You served ${this.served()} visitors and nobody lost their place. ${this.record ? 'That is your best so far.' : `Your best is ${this.best()}.`}`;
    }
    if (last === null) return 'Both engines are on. Switch one off and watch its visitors.';
    const other = LETTER[1 - last], me = LETTER[last];
    if (!on[0] && !on[1]) return 'Both engines are off, so everyone waits by the jar. It still holds their places. Switch one back on.';
    if (on[last]) return `Engine ${me} is back on and taking visitors again.`;
    const n = this.moved();
    return `Engine ${me} is off. ${n === 1 ? '1 visitor' : `${n} visitors`} moved to engine ${other} and kept their place.`;
  });

  private advice(): string {
    const on = this.engines(), broken = this.broken(), heat = this.heat();
    if (broken[0] && broken[1]) return 'Both engines overheated. Everyone waits by the jar until one cools down.';
    const down = broken.indexOf(true);
    if (down >= 0) return `Engine ${LETTER[down]} overheated. Engine ${LETTER[1 - down]} carries everyone until it cools down.`;
    if (!on[0] && !on[1]) return 'Both engines are off, so nobody is moving. Switch one on.';
    const hot = heat[0] >= heat[1] ? 0 : 1;
    if (on[hot] && heat[hot] >= 65) return `Engine ${LETTER[hot]} is close to overheating. Switch it off to rest it.`;
    return 'Rest an engine before it overheats. Its visitors hop to the other one.';
  }

  private readonly stages = new Map<HTMLElement, { stage: StageName; ratio: number }>();
  private town?: Town;
  private scene?: TownScene;
  private current?: HTMLElement;
  private observer?: IntersectionObserver;
  private turnHost?: HTMLElement;
  private shownTurn = -1;
  private still = false;
  private timer = 0;

  /** Called in the browser only, once per stage element. */
  attach(host: HTMLElement, stage: StageName): void {
    if (!this.observer) {
      this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.canPlay.set(!this.still);
      this.best.set(savedBest());
      this.town = new Town();
      this.observer = new IntersectionObserver((entries) => {
        for (const e of entries) this.stages.get(e.target as HTMLElement)!.ratio = e.isIntersecting ? e.intersectionRatio + 0.001 : 0;
        this.choose();
      }, { threshold: [0, 0.15, 0.3, 0.5, 0.75], rootMargin: '80px' });
      document.addEventListener('visibilitychange', () => this.choose());
      const begin = () => ('requestIdleCallback' in window ? requestIdleCallback(() => this.load(), { timeout: 1200 }) : setTimeout(() => this.load(), 200));
      if (document.readyState === 'complete') begin();
      else addEventListener('load', begin, { once: true });
    }
    if (stage === 'front') this.turnHost = host.closest('section')!;
    this.stages.set(host, { stage, ratio: 0 });
    this.observer.observe(host);
  }

  turn(back = !this.back()): void {
    this.back.set(back);
    this.picked.set(null);
    if (this.scene) this.scene.turnTo(back);
    else this.showTurn(back ? 1 : 0);
  }

  toggleEngine(id: EngineId): void {
    const town = this.town;
    if (!town || town.broken[id]) return;
    // A tap meant for the last second of a shift must not wipe the result.
    if (performance.now() - this.ended < 1500) return;
    this.finished.set(false);
    town.setEngine(id, !town.on[id]);
    this.moved.set(town.moved);
    this.lastEngine.set(id);
    // Without motion there are no hops to watch, so jump to where everyone ends up.
    if (this.still) for (let i = 0; i < 90; i++) town.step(1 / 30);
    this.scene?.engineChanged();
    this.readTown();
  }

  startShift(): void {
    if (!this.town || this.still) return;
    this.town.startShift();
    this.finished.set(false);
    this.lastEngine.set(null);
    this.readTown();
  }

  pick(shop: number): void {
    this.picked.set(shop);
    this.town?.invite(shop);
    this.scene?.celebrate(shop);
  }

  rename(name: string): void {
    this.name.set(name);
    this.scene?.setName(name.trim());
  }

  private async load(): Promise<void> {
    const town = this.town!;
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) throw new Error('WebGL 2 is not available');
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      const [{ TownScene }] = await Promise.all([import('./scene'), document.fonts.load('900 40px Anybody', 'ABC')]);
      const scene = new TownScene(town, {
        turn: (t) => this.showTurn(t),
        side: (back) => { this.back.set(back); this.picked.set(null); },
        shop: (i) => this.pick(i),
        engine: (id) => this.toggleEngine(id),
      }, this.still);
      scene.canvas.addEventListener('webglcontextlost', () => this.flat());
      this.scene = scene;
      if (this.name()) scene.setName(this.name().trim());
      if (this.back()) scene.turnTo(true);
      this.current = undefined;
      this.choose();
      requestAnimationFrame(() => { this.live.set(true); });
    } catch {
      this.flat();
    }
    window.setInterval(() => this.readTown(), 120);
  }

  /** No 3D: the pictures stay, and the town still runs so the engine controls tell the same story. */
  private flat(): void {
    this.scene?.stop();
    this.scene?.canvas.remove();
    this.scene = undefined;
    this.current = undefined;
    this.live.set(false);
    this.showTurn(this.back() ? 1 : 0);
    if (!this.timer && !this.still) this.timer = window.setInterval(() => this.town!.step(0.1), 100);
  }

  private choose(): void {
    let best: HTMLElement | undefined, top = 0;
    for (const [host, s] of this.stages) if (s.ratio > top) { best = host; top = s.ratio; }
    if (document.hidden) best = undefined;
    if (!this.scene) return;
    if (!best) { this.scene.stop(); this.current = undefined; return; }
    if (best !== this.current) this.scene.setStage(this.stages.get(best)!.stage, best);
    this.current = best;
    this.scene.start();
  }

  private readTown(): void {
    const t = this.town!, a = t.riders(0), b = t.riders(1), w = t.waiting();
    if (a !== this.riders()[0] || b !== this.riders()[1]) this.riders.set([a, b]);
    if (w !== this.waiting()) this.waiting.set(w);
    if (t.on[0] !== this.engines()[0] || t.on[1] !== this.engines()[1]) this.engines.set([...t.on]);
    const heat = t.heat.map((h) => Math.round(h * 100)) as [number, number];
    if (heat[0] !== this.heat()[0] || heat[1] !== this.heat()[1]) this.heat.set(heat);
    if (t.broken[0] !== this.broken()[0] || t.broken[1] !== this.broken()[1]) this.broken.set([...t.broken]);
    if (!t.playing && !this.playing()) return;
    this.left.set(Math.ceil(t.left));
    this.served.set(t.served);
    if (this.playing() && !t.playing) {
      this.record = t.served > this.best();
      if (this.record) {
        this.best.set(t.served);
        try { localStorage.setItem(BEST, String(t.served)); } catch { /* Private mode: the best lasts until reload. */ }
      }
      this.ended = performance.now();
      this.finished.set(true);
    }
    this.playing.set(t.playing);
  }

  /** Written straight to the element: it changes every frame while the town turns. */
  private showTurn(amount: number): void {
    if (this.current && this.stages.get(this.current)?.stage !== 'front') return;
    if (Math.abs(amount - this.shownTurn) < 0.003) return;
    this.shownTurn = amount;
    this.turnHost?.style.setProperty('--turn', amount.toFixed(3));
  }
}

function savedBest(): number {
  try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; }
}
