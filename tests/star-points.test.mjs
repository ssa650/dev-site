import test from 'node:test';
import assert from 'node:assert/strict';
import { arrival, nextStar, starPoints } from '../src/lib/star-points.ts';

const names = ['M16 ES-1', 'M16 ES-2', 'M16 S-1', 'M16 S-2'];

test('only the four M16 sources are destinations, grouped by pillar', () => {
  assert.deepEqual(Object.keys(starPoints), names);
  assert.deepEqual(names.map(name => starPoints[name].pillar), [1, 2, 3, 3]);
  for (const { light, dust, rim, size } of Object.values(starPoints)) {
    for (const color of [light, dust, rim]) assert.match(color, /^#[a-f0-9]{6}$/);
    assert.ok(size > 0 && size <= 1);
  }
});

test('a tour visits every point once, even without storage', () => {
  let last;
  for (let round = 0; round < 20; round++) {
    const visits = names.map(() => nextStar());
    assert.notEqual(visits[0], last);
    assert.deepEqual(new Set(visits), new Set(names));
    last = visits.at(-1);
  }
});

test('a history visit cannot launch straight back to the same star', () => {
  const visited = [nextStar(), nextStar(), nextStar()];
  const restored = names.find(name => !visited.includes(name));
  assert.notEqual(nextStar(restored), restored);
});

test('arrival restores named stars and replaces old numeric destinations', () => {
  const history = {
    state: { sky: { view: 'about', id: 18 }, unrelated: 5 },
    replaceState(state) { this.state = state; },
  };
  globalThis.window = { history };
  try {
    assert.ok(names.includes(arrival('about')));
    assert.equal(arrival('projects', 'M16 S-1'), 'M16 S-1');
    assert.equal(arrival('projects'), 'M16 S-1');
    assert.equal(history.state.unrelated, 5);
  } finally {
    delete globalThis.window;
  }
});

test('both flights move forward and settle before the destination opens', async () => {
  const { flightDuration, flightFrame } = await import('../src/lib/nebula.ts');
  const docked = flightFrame(0, true);
  assert.equal(flightFrame(0, false).gasLight, 1);
  assert.equal(docked.volume, 0);
  for (const fromStar of [false, true]) {
    let previous = flightFrame(0, fromStar);
    assert.equal(previous.distance, 0);
    for (let ms = 10; ms <= flightDuration; ms += 10) {
      const frame = flightFrame(ms / 1000, fromStar);
      assert.ok(frame.distance >= previous.distance && frame.distance <= 1);
      assert.ok(frame.arrival >= previous.arrival && frame.arrival <= 1);
      assert.ok(frame.volume >= 0 && frame.volume <= 1);
      if (fromStar) assert.equal(frame.gasLight, docked.gasLight);
      previous = frame;
    }
    assert.equal(flightFrame(1.3, fromStar).volume, 1);
    assert.equal(previous.distance, 1);
    assert.equal(previous.arrival, 1);
    assert.equal(previous.volume, 0);
    assert.equal(previous.gasLight, docked.gasLight);
  }
});
