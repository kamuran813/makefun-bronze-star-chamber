// Headless playthrough checks for the chamber logic in game.js.
// Run with: node game/game.test.mjs
import assert from 'node:assert/strict';
import {
  createGame,
  pickUp,
  lightCandle,
  turnMirror,
  readMural,
  confirmDial,
  useKey,
  enterCode,
  gatesCleared,
  grade,
  serialize,
  deserialize,
  DIAL_SOLUTION,
} from './game.js';

const s = createGame();

// Gate 1: damp wick needs both items.
assert.equal(lightCandle(s).message, 'need-striker-and-resin');
assert.equal(pickUp(s, 'fire-striker').ok, true);
assert.equal(lightCandle(s).message, 'wick-too-damp');
assert.equal(pickUp(s, 'pine-resin').ok, true);
assert.equal(lightCandle(s).message, 'candle-lit');

// Gate 2: mirror needs two turns to face the mural.
assert.equal(readMural(s).ok, false);
turnMirror(s);
assert.equal(readMural(s).ok, false);
assert.equal(turnMirror(s).message, 'mirror-aligned');

// Gate 3: mural clue, then dial in star-count order.
assert.equal(readMural(s).ok, true);
assert.deepEqual(DIAL_SOLUTION, ['tiger', 'dragon', 'tortoise', 'bird']);
const before = s.penaltySeconds;
assert.equal(confirmDial(s, ['dragon', 'tiger', 'tortoise', 'bird']).ok, false);
assert.equal(s.penaltySeconds, before + 10);
assert.equal(confirmDial(s, DIAL_SOLUTION).message, 'niche-open');
assert.equal(s.inventory.has('jade-key'), true);
assert.equal(s.inventory.has('tortoise-shell'), true);

// Gate 4: decoy bronze key bends, jade key fits.
pickUp(s, 'bronze-key');
assert.equal(useKey(s, 'bronze-key').message, 'bronze-key-bent');
assert.equal(useKey(s, 'jade-key').message, 'jade-key-inserted');

// Gate 5: inscription code is a trap, assembled code opens the door.
assert.equal(enterCode(s, '3579').message, 'trap-code');
assert.equal(enterCode(s, '0000').message, 'wrong-code');
assert.equal(enterCode(s, '4826').message, 'escaped');
assert.equal(gatesCleared(s), 5);

const result = grade(s, 120);
assert.ok(result.score > 0);
assert.ok(['S', 'A', 'B', 'C'].includes(result.rank));

// Save/restore round-trip keeps progress and inventory.
const restored = deserialize(serialize(s));
assert.equal(restored.escaped, true);
assert.equal(restored.inventory.has('jade-key'), true);
assert.equal(gatesCleared(restored), 5);

console.log('game.test.mjs: all playthrough checks passed');
console.log('grade sample:', result);
