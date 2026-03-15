export type BugRule = {
  id: string;
  name: string;
  description: string;
  apply: (a: number, op: string, b: number) => number;
};

export type GameState = 'playing' | 'solved' | 'failed';

export type TestEntry = {
  a: number;
  op: string;
  b: number;
  displayed: number;
  expected: number;
};

export type Difficulty = 'easy' | 'normal' | 'hard';
