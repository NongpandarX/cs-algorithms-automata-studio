/**
 * Theory of Computation (CP353005):
 * Deterministic Finite Automaton (DFA) evaluator &
 * NFA-to-DFA Subset Construction with Epsilon-Closure.
 */

export class DFA {
  constructor({ states, alphabet, transitions, startState, acceptStates }) {
    this.states = new Set(states);
    this.alphabet = new Set(alphabet);
    this.transitions = transitions;
    this.startState = startState;
    this.acceptStates = new Set(acceptStates);
  }

  evaluate(input) {
    let current = this.startState;
    const trace = [{ step: 0, symbol: 'ε', from: null, to: current }];

    for (let i = 0; i < input.length; i++) {
      const symbol = input[i];
      if (!this.alphabet.has(symbol)) {
        return {
          accepted: false,
          finalState: current,
          error: `Symbol '${symbol}' is not in alphabet {${[...this.alphabet].join(', ')}}`,
          trace,
        };
      }
      const next = this.transitions[current]?.[symbol];
      if (next === undefined) {
        return {
          accepted: false,
          finalState: null,
          error: `Missing transition δ(${current}, '${symbol}')`,
          trace,
        };
      }
      trace.push({ step: i + 1, symbol, from: current, to: next });
      current = next;
    }

    return {
      accepted: this.acceptStates.has(current),
      finalState: current,
      error: null,
      trace,
    };
  }
}

/**
 * Converts an NFA (with optional '' epsilon transitions) to an equivalent DFA
 * using Powerset / Subset Construction.
 */
export function nfaToDfa({ alphabet, transitions, startState, acceptStates }) {
  const acceptSet = new Set(acceptStates);

  function epsilonClosure(stateSet) {
    const stack = [...stateSet];
    const closure = new Set(stateSet);
    while (stack.length > 0) {
      const s = stack.pop();
      const epsTargets = transitions[s]?.[''] || [];
      for (const next of epsTargets) {
        if (!closure.has(next)) {
          closure.add(next);
          stack.push(next);
        }
      }
    }
    return [...closure].sort();
  }

  const label = (arr) => (arr.length === 0 ? '∅' : `{${arr.join(',')}}`);

  const startClosure = epsilonClosure([startState]);
  const startLabel = label(startClosure);
  const queue = [startClosure];
  const seen = new Map([[startLabel, startClosure]]);
  const dfaTransitions = {};
  const dfaAccept = [];

  while (queue.length > 0) {
    const currentSet = queue.shift();
    const currLabel = label(currentSet);
    dfaTransitions[currLabel] = {};

    if (currentSet.some((s) => acceptSet.has(s))) {
      dfaAccept.push(currLabel);
    }

    for (const sym of alphabet) {
      const moved = new Set();
      for (const s of currentSet) {
        for (const t of transitions[s]?.[sym] || []) moved.add(t);
      }
      const nextClosure = epsilonClosure([...moved]);
      const nextLabel = label(nextClosure);
      dfaTransitions[currLabel][sym] = nextLabel;

      if (!seen.has(nextLabel)) {
        seen.set(nextLabel, nextClosure);
        queue.push(nextClosure);
      }
    }
  }

  return new DFA({
    states: [...seen.keys()],
    alphabet,
    transitions: dfaTransitions,
    startState: startLabel,
    acceptStates: dfaAccept,
  });
}

export const PRESET_DFAS = {
  divisibleBy3: {
    name: 'Binary Number Divisible by 3',
    description: 'Accepts binary strings whose base-2 integer value is divisible by 3 (e.g., 0, 11, 110, 1001).',
    dfa: new DFA({
      states: ['q0', 'q1', 'q2'],
      alphabet: ['0', '1'],
      startState: 'q0',
      acceptStates: ['q0'],
      transitions: {
        q0: { '0': 'q0', '1': 'q1' },
        q1: { '0': 'q2', '1': 'q0' },
        q2: { '0': 'q1', '1': 'q2' },
      },
    }),
  },
  endsWith01: {
    name: 'Binary Strings Ending with "01"',
    description: 'Accepts strings over {0, 1} that terminate with the substring "01".',
    dfa: new DFA({
      states: ['q0', 'q1', 'q2'],
      alphabet: ['0', '1'],
      startState: 'q0',
      acceptStates: ['q2'],
      transitions: {
        q0: { '0': 'q1', '1': 'q0' },
        q1: { '0': 'q1', '1': 'q2' },
        q2: { '0': 'q1', '1': 'q0' },
      },
    }),
  },
  evenZerosAndOnes: {
    name: 'Even Number of 0s and Even Number of 1s',
    description: 'Parity automaton requiring both 0-count and 1-count to be even.',
    dfa: new DFA({
      states: ['EE', 'OE', 'EO', 'OO'],
      alphabet: ['0', '1'],
      startState: 'EE',
      acceptStates: ['EE'],
      transitions: {
        EE: { '0': 'OE', '1': 'EO' },
        OE: { '0': 'EE', '1': 'OO' },
        EO: { '0': 'OO', '1': 'EE' },
        OO: { '0': 'EO', '1': 'OE' },
      },
    }),
  },
};
