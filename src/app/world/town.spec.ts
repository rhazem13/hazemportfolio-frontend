import { EngineId, Town } from './town';

function seeded(seed = 7): () => number {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function run(town: Town, seconds: number): void {
  for (let t = 0; t < seconds; t += 1 / 60) town.step(1 / 60);
}
const inside = (town: Town, engine: EngineId) =>
  town.visitors.filter((v) => v.engine === engine && (v.phase === 'ride' || v.phase === 'hop')).map((v) => v.id);

describe('Town', () => {
  it('moves every rider to the other engine when theirs is switched off', () => {
    const town = new Town(40, seeded());
    run(town, 10);
    const riders = inside(town, 0);
    expect(riders.length).toBeGreaterThan(0);

    town.setEngine(0, false);

    expect(town.moved).toBe(riders.length);
    expect(inside(town, 0)).toEqual([]);
    expect(inside(town, 1)).toEqual(expect.arrayContaining(riders));
    run(town, 20);
    expect(inside(town, 0)).toEqual([]);
  });

  it('gives each rider their own place, even when one engine carries everyone', () => {
    const town = new Town(40, seeded());
    run(town, 10);
    town.setEngine(1, false);
    run(town, 3);
    const slots = town.visitors.filter((v) => v.phase === 'ride').map((v) => v.slot);
    expect(new Set(slots).size).toBe(slots.length);
  });

  it('keeps visitors waiting at the jar while both engines are off, then carries them again', () => {
    const town = new Town(40, seeded());
    town.setEngine(0, false);
    town.setEngine(1, false);
    run(town, 4);
    expect(town.riders(0) + town.riders(1)).toBe(0);
    expect(town.waiting()).toBeGreaterThanOrEqual(12);

    town.setEngine(1, true);
    run(town, 0.5);
    expect(town.waiting()).toBe(0);
    expect(town.riders(1)).toBeGreaterThanOrEqual(12);
  });

  it('uses a repaired engine again', () => {
    const town = new Town(40, seeded());
    town.setEngine(0, false);
    run(town, 5);
    town.setEngine(0, true);
    run(town, 40);
    expect(town.riders(0)).toBeGreaterThan(0);
  });

  it('overheats an engine nobody rests, and brings it back once it has cooled', () => {
    const town = new Town(40, seeded());
    town.startShift();
    let t = 0;
    while (!town.broken[0] && !town.broken[1] && t < 45) { town.step(1 / 60); t += 1 / 60; }
    expect(t).toBeGreaterThan(5);
    expect(t).toBeLessThan(25);
    const hot = (town.broken[0] ? 0 : 1) as EngineId;
    town.setEngine(hot, true);
    expect(town.on[hot]).toBe(false);
    run(town, 11);
    expect(town.broken[hot]).toBe(false);
  });

  it('rewards resting the engines over leaving them alone', () => {
    const play = (rest: boolean) => {
      const town = new Town(40, seeded());
      town.startShift();
      while (town.playing) {
        if (rest) for (const e of [0, 1] as EngineId[]) {
          if (town.on[e] && town.heat[e] > 0.6 && town.on[1 - e]) town.setEngine(e, false);
          else if (!town.on[e] && town.heat[e] < 0.1) town.setEngine(e, true);
        }
        town.step(1 / 60);
      }
      expect(town.on).toEqual([true, true]);
      return town.served;
    };
    const careful = play(true), careless = play(false);
    expect(careful).toBeGreaterThan(careless * 1.2);
  });

  it('keeps shoved visitors on the pavement and out of the shops', () => {
    const town = new Town(40, seeded());
    for (let i = 0; i < 300; i++) {
      town.push(Math.sin(i) * 4, 1 + (i % 4), 9, -6, 3);
      town.step(1 / 60);
      for (const v of town.visitors.filter((p) => p.phase === 'pavement')) {
        expect(Math.hypot(v.x, v.z)).toBeLessThan(4.85);
        expect(v.z).toBeGreaterThan(0.6);
        expect(v.y).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
