import type { BugRule } from './types';

export const ALL_BUG_RULES: BugRule[] = [
  {
    id: 'add_one_to_result',
    name: '答えに1を足す',
    description: 'どんな計算も答えが1大きくなる',
    apply: (a, op, b) => correctCalc(a, op, b) + 1,
  },
  {
    id: 'sub_one_from_result',
    name: '答えから1を引く',
    description: 'どんな計算も答えが1小さくなる',
    apply: (a, op, b) => correctCalc(a, op, b) - 1,
  },
  {
    id: 'swap_plus_minus',
    name: '+と−を取り違える',
    description: '足し算と引き算の演算子が逆になっている',
    apply: (a, op, b) => {
      if (op === '+') return a - b;
      if (op === '-') return a + b;
      return correctCalc(a, op, b);
    },
  },
  {
    id: 'swap_mul_div',
    name: '×と÷を取り違える',
    description: '掛け算と割り算の演算子が逆になっている',
    apply: (a, op, b) => {
      if (op === '×') return b === 0 ? 0 : Math.round((a / b) * 100) / 100;
      if (op === '÷') return Math.round(a * b * 100) / 100;
      return correctCalc(a, op, b);
    },
  },
  {
    id: 'double_first_operand',
    name: '最初の数を2倍する',
    description: 'A op B のAが2倍になってから計算される',
    apply: (a, op, b) => correctCalc(a * 2, op, b),
  },
  {
    id: 'result_mod_10_wrong',
    name: '1の位を0にする',
    description: '答えの1の位が常に0になる',
    apply: (a, op, b) => Math.floor(correctCalc(a, op, b) / 10) * 10,
  },
  {
    id: 'add_both_operands',
    name: '演算子を無視して足す',
    description: 'どんな演算子でもAとBを足した値を返す',
    apply: (a, _op, b) => a + b,
  },
  {
    id: 'result_times_two',
    name: '答えを2倍する',
    description: '正しい答えを2倍にして表示する',
    apply: (a, op, b) => correctCalc(a, op, b) * 2,
  },
  {
    id: 'swap_a_b',
    name: 'AとBを入れ替える',
    description: '入力された数字の順番が入れ替わって計算される',
    apply: (a, op, b) => correctCalc(b, op, a),
  },
  {
    id: 'add_a_to_result',
    name: '最初の数を答えに足す',
    description: '正しい答えにさらにAを足した値を返す',
    apply: (a, op, b) => correctCalc(a, op, b) + a,
  },
  {
    id: 'digits_reversed',
    name: '答えの数字を逆順にする',
    description: '42→24、123→321のように桁が逆になる',
    apply: (a, op, b) => {
      const r = correctCalc(a, op, b);
      const s = Math.round(r).toString().replace('-', '');
      const rev = parseInt(s.split('').reverse().join(''), 10);
      return r < 0 ? -rev : rev;
    },
  },
  {
    id: 'minus_always_positive',
    name: '引き算は常に絶対値',
    description: '引き算の答えが常に正の数になる（絶対値）',
    apply: (a, op, b) => {
      if (op === '-') return Math.abs(a - b);
      return correctCalc(a, op, b);
    },
  },
];

export function correctCalc(a: number, op: string, b: number): number {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '×') return a * b;
  if (op === '÷') return b === 0 ? 0 : Math.round((a / b) * 100) / 100;
  return 0;
}

export function pickRandomRules(difficulty: 'easy' | 'normal' | 'hard'): BugRule[] {
  const shuffled = [...ALL_BUG_RULES].sort(() => Math.random() - 0.5);
  const count = difficulty === 'easy' ? 1 : difficulty === 'normal' ? 1 : 2;
  return shuffled.slice(0, count);
}
