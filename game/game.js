// Bronze Star-Chart Chamber — core puzzle logic.
//
// This module holds the escape-room rules as a small, testable state
// machine. The page (index.html) renders the chamber and forwards
// clicks here; keeping the rules separate from the artwork means the
// whole solution path can be exercised headlessly under Node.
//
// The chamber has five gates, in order:
//   1. Light the candle stand. The wick is damp, so the player needs
//      both the fire striker and pine resin before it will catch.
//   2. Turn the bronze mirror until it faces the mural. Two turns
//      from its resting angle; candlelight alone is not enough.
//   3. Read the mural. Each of the four beasts carries a different
//      number of stars (tiger 1, dragon 2, tortoise 3, bird 4), so
//      the dial order is tiger, dragon, tortoise, bird. Confirming a
//      wrong order costs time instead of failing outright.
//   4. The opened niche holds a jade key and a tortoise shell. A
//      bronze key on the stone table is a decoy and bends in the lock.
//   5. The door inscription advertises 3579, which is a trap. The
//      real code is assembled from a bamboo slip hidden by the mural
//      and the shell from the niche: 4826.

export const BEASTS = ['tiger', 'dragon', 'tortoise', 'bird'];
export const STAR_COUNTS = { tiger: 1, dragon: 2, tortoise: 3, bird: 4 };
export const DIAL_SOLUTION = [...BEASTS].sort(
  (a, b) => STAR_COUNTS[a] - STAR_COUNTS[b],
);
export const DOOR_CODE = '4826';
export const TRAP_CODE = '3579';

export const PENALTIES = {
  wrongDial: 10,
  trapCode: 30,
  wrongCode: 15,
};

export function createGame() {
  return {
    inventory: new Set(),
    candleLit: false,
    mirrorTurns: 0,
    muralRead: false,
    nicheOpen: false,
    keyInserted: false,
    escaped: false,
    moves: 0,
    hintsUsed: 0,
    penaltySeconds: 0,
    startedAt: null,
  };
}

function take(state, item) {
  state.moves += 1;
  if (state.inventory.has(item)) {
    return { ok: false, message: 'already-carried', item };
  }
  state.inventory.add(item);
  return { ok: true, message: 'picked-up', item };
}

export function pickUp(state, item) {
  const known = ['fire-striker', 'pine-resin', 'bronze-key'];
  if (!known.includes(item)) {
    return { ok: false, message: 'not-here', item };
  }
  return take(state, item);
}

export function lightCandle(state) {
  state.moves += 1;
  if (state.candleLit) {
    return { ok: false, message: 'already-lit' };
  }
  const hasStriker = state.inventory.has('fire-striker');
  const hasResin = state.inventory.has('pine-resin');
  if (!hasStriker && !hasResin) {
    return { ok: false, message: 'need-striker-and-resin' };
  }
  if (!hasStriker) {
    return { ok: false, message: 'need-striker' };
  }
  if (!hasResin) {
    return { ok: false, message: 'wick-too-damp' };
  }
  state.candleLit = true;
  return { ok: true, message: 'candle-lit' };
}

export function turnMirror(state) {
  state.moves += 1;
  if (!state.candleLit) {
    return { ok: false, message: 'too-dark' };
  }
  state.mirrorTurns += 1;
  const aligned = state.mirrorTurns % 4 === 2;
  return {
    ok: aligned,
    message: aligned ? 'mirror-aligned' : 'mirror-off',
    turns: state.mirrorTurns,
  };
}

export function mirrorAligned(state) {
  return state.candleLit && state.mirrorTurns % 4 === 2;
}

export function readMural(state) {
  state.moves += 1;
  if (!mirrorAligned(state)) {
    return { ok: false, message: 'mural-unreadable' };
  }
  state.muralRead = true;
  state.inventory.add('bamboo-slip');
  return {
    ok: true,
    message: 'mural-read',
    starCounts: { ...STAR_COUNTS },
    clue: 'moon-full minus one, tide-rise plus one',
  };
}

export function confirmDial(state, order) {
  state.moves += 1;
  if (!state.muralRead) {
    return { ok: false, message: 'dial-blind' };
  }
  if (state.nicheOpen) {
    return { ok: false, message: 'niche-already-open' };
  }
  const correct =
    Array.isArray(order) &&
    order.length === DIAL_SOLUTION.length &&
    order.every((beast, i) => beast === DIAL_SOLUTION[i]);
  if (!correct) {
    state.penaltySeconds += PENALTIES.wrongDial;
    return {
      ok: false,
      message: 'dial-wrong',
      penalty: PENALTIES.wrongDial,
    };
  }
  state.nicheOpen = true;
  state.inventory.add('jade-key');
  state.inventory.add('tortoise-shell');
  return { ok: true, message: 'niche-open' };
}

export function useKey(state, which) {
  state.moves += 1;
  if (which === 'bronze-key') {
    if (!state.inventory.has('bronze-key')) {
      return { ok: false, message: 'not-carried' };
    }
    state.inventory.delete('bronze-key');
    return { ok: false, message: 'bronze-key-bent' };
  }
  if (which !== 'jade-key' || !state.inventory.has('jade-key')) {
    return { ok: false, message: 'not-carried' };
  }
  state.keyInserted = true;
  return { ok: true, message: 'jade-key-inserted' };
}

export function enterCode(state, code) {
  state.moves += 1;
  if (!state.keyInserted) {
    return { ok: false, message: 'lock-sealed' };
  }
  if (!state.inventory.has('bamboo-slip')) {
    return { ok: false, message: 'missing-slip' };
  }
  if (code === TRAP_CODE) {
    state.penaltySeconds += PENALTIES.trapCode;
    return { ok: false, message: 'trap-code', penalty: PENALTIES.trapCode };
  }
  if (code !== DOOR_CODE) {
    state.penaltySeconds += PENALTIES.wrongCode;
    return { ok: false, message: 'wrong-code', penalty: PENALTIES.wrongCode };
  }
  state.escaped = true;
  return { ok: true, message: 'escaped' };
}

export function gatesCleared(state) {
  let cleared = 0;
  if (state.candleLit) cleared += 1;
  if (mirrorAligned(state)) cleared += 1;
  if (state.nicheOpen) cleared += 1;
  if (state.keyInserted) cleared += 1;
  if (state.escaped) cleared += 1;
  return cleared;
}

export function grade(state, elapsedSeconds) {
  const total = elapsedSeconds + state.penaltySeconds;
  const score = Math.max(
    0,
    1000 - total - state.moves * 2 - state.hintsUsed * 25,
  );
  let rank = 'C';
  if (score >= 850) rank = 'S';
  else if (score >= 700) rank = 'A';
  else if (score >= 500) rank = 'B';
  return { score, rank, totalSeconds: total };
}

// Save/restore helpers so the page can persist a run in
// localStorage and resume it after a reload. Sets do not survive
// JSON, so the inventory travels as a plain array.
export function serialize(state) {
  return JSON.stringify({
    ...state,
    inventory: [...state.inventory],
  });
}

export function deserialize(text) {
  const raw = JSON.parse(text);
  const state = createGame();
  Object.assign(state, raw);
  state.inventory = new Set(raw.inventory ?? []);
  return state;
}

export function hint(state) {
  state.hintsUsed += 1;
  if (!state.candleLit) return 'hint-candle';
  if (!mirrorAligned(state)) return 'hint-mirror';
  if (!state.muralRead) return 'hint-mural';
  if (!state.nicheOpen) return 'hint-dial';
  if (!state.keyInserted) return 'hint-key';
  if (!state.escaped) return 'hint-code';
  return 'hint-done';
}
