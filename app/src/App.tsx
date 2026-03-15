import { useState, useCallback } from 'react';
import type { BugRule, GameState, TestEntry, Difficulty } from './types';
import { ALL_BUG_RULES, correctCalc, pickRandomRules } from './bugRules';
import './App.css';

const OPS = ['+', '-', '×', '÷'];

function applyBugs(rules: BugRule[], a: number, op: string, b: number): number {
  if (rules.length === 1) return rules[0].apply(a, op, b);
  // Hard mode: both bugs apply; use first rule that differs from correct
  const r1 = rules[0].apply(a, op, b);
  const r2 = rules[1].apply(a, op, b);
  const correct = correctCalc(a, op, b);
  if (r1 !== correct) return r1;
  return r2;
}

type Screen = 'menu' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [bugRules, setBugRules] = useState<BugRule[]>([]);
  const [display, setDisplay] = useState('0');
  const [firstNum, setFirstNum] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingSecond, setWaitingSecond] = useState(false);
  const [history, setHistory] = useState<TestEntry[]>([]);
  const [triesLeft, setTriesLeft] = useState(10);
  const [gameState, setGameState] = useState<GameState>('playing');
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [resultMsg, setResultMsg] = useState('');
  const [shakeAnim, setShakeAnim] = useState(false);
  const [glowAnim, setGlowAnim] = useState(false);
  const [score, setScore] = useState(0);

  const startGame = useCallback((diff: Difficulty) => {
    const rules = pickRandomRules(diff);
    setBugRules(rules);
    setDifficulty(diff);
    setDisplay('0');
    setFirstNum(null);
    setOperator(null);
    setWaitingSecond(false);
    setHistory([]);
    const tries = diff === 'easy' ? 12 : diff === 'normal' ? 10 : 8;
    setTriesLeft(tries);
    setGameState('playing');
    setSelectedAnswers([]);
    setShowHint(false);
    setHintUsed(false);
    setResultMsg('');
    setScore(0);
    setScreen('game');
  }, []);

  const pressDigit = (d: string) => {
    if (gameState !== 'playing') return;
    if (waitingSecond) {
      setDisplay(d);
      setWaitingSecond(false);
    } else {
      setDisplay(prev => (prev === '0' ? d : prev.length < 6 ? prev + d : prev));
    }
  };

  const pressOp = (op: string) => {
    if (gameState !== 'playing') return;
    const num = parseFloat(display);
    if (!isNaN(num)) setFirstNum(num);
    setOperator(op);
    setWaitingSecond(true);
  };

  const pressEquals = () => {
    if (gameState !== 'playing') return;
    if (firstNum === null || operator === null) return;
    const b = parseFloat(display);
    if (isNaN(b)) return;
    const correct = correctCalc(firstNum, operator, b);
    const bugged = applyBugs(bugRules, firstNum, operator, b);
    const displayed = parseFloat(bugged.toFixed(2));

    const entry: TestEntry = { a: firstNum, op: operator, b, displayed, expected: correct };
    setHistory(prev => [entry, ...prev.slice(0, 19)]);
    setDisplay(String(displayed));
    setFirstNum(null);
    setOperator(null);
    setWaitingSecond(false);

    const remaining = triesLeft - 1;
    setTriesLeft(remaining);
    if (remaining <= 0 && gameState === 'playing') {
      setGameState('failed');
      setResultMsg('試行回数が尽きました...');
    }
  };

  const pressClear = () => {
    setDisplay('0');
    setFirstNum(null);
    setOperator(null);
    setWaitingSecond(false);
  };

  const toggleAnswer = (ruleId: string) => {
    const maxSelect = difficulty === 'hard' ? 2 : 1;
    setSelectedAnswers(prev => {
      if (prev.includes(ruleId)) return prev.filter(id => id !== ruleId);
      if (prev.length >= maxSelect) return prev;
      return [...prev, ruleId];
    });
  };

  const submitGuess = () => {
    if (gameState !== 'playing') return;
    const correctIds = bugRules.map(r => r.id).sort();
    const guessedIds = [...selectedAnswers].sort();
    const isCorrect =
      correctIds.length === guessedIds.length &&
      correctIds.every((id, i) => id === guessedIds[i]);

    if (isCorrect) {
      const bonus = hintUsed ? 50 : 100;
      const s = bonus + triesLeft * 10;
      setScore(s);
      setGameState('solved');
      setResultMsg(`正解！バグを特定しました！`);
      setGlowAnim(true);
      setTimeout(() => setGlowAnim(false), 2000);
    } else {
      setShakeAnim(true);
      setTimeout(() => setShakeAnim(false), 500);
      const remaining = triesLeft - 1;
      setTriesLeft(remaining);
      if (remaining <= 0) {
        setGameState('failed');
        setResultMsg('試行回数が尽きました...');
      }
    }
  };

  const useHint = () => {
    setShowHint(true);
    setHintUsed(true);
    setTriesLeft(prev => Math.max(0, prev - 2));
  };

  const difficultyLabel: Record<Difficulty, string> = { easy: '簡単', normal: '普通', hard: '難しい' };
  const difficultyColor: Record<Difficulty, string> = { easy: '#4ade80', normal: '#facc15', hard: '#f87171' };

  return (
    <div className="app">
      {screen === 'menu' && (
        <div className="menu-screen">
          <div className="title-block">
            <div className="title-icon">🔢</div>
            <h1>壊れた計算機の謎</h1>
            <p className="subtitle">
              この計算機には体系的なバグが仕込まれている。<br />
              計算結果から法則を見破れ！
            </p>
          </div>
          <div className="difficulty-section">
            <h2>難易度を選択</h2>
            <div className="difficulty-cards">
              {(['easy', 'normal', 'hard'] as Difficulty[]).map(d => (
                <button key={d} className={`diff-card diff-${d}`} onClick={() => startGame(d)}>
                  <span className="diff-label">{difficultyLabel[d]}</span>
                  <span className="diff-tries">
                    {d === 'easy' ? '試行12回 / バグ1個' : d === 'normal' ? '試行10回 / バグ1個' : '試行8回 / バグ2個'}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="how-to">
            <h3>遊び方</h3>
            <ol>
              <li>計算機で好きな式を入力して実行</li>
              <li>表示される答えの「おかしさ」に気づく</li>
              <li>バグの法則を推理して、正体を当てる</li>
            </ol>
          </div>
        </div>
      )}

      {screen === 'game' && (
        <div className="game-screen">
          <div className="game-header">
            <button className="back-btn" onClick={() => setScreen('menu')}>← メニュー</button>
            <div className="status-bar">
              <span className="diff-badge" style={{ color: difficultyColor[difficulty] }}>
                {difficultyLabel[difficulty]}
              </span>
              <span className="tries-left">
                残り試行: <strong style={{ color: triesLeft <= 3 ? '#f87171' : '#e2e8f0' }}>{triesLeft}</strong>
              </span>
            </div>
          </div>

          <div className={`calculator ${shakeAnim ? 'shake' : ''} ${glowAnim ? 'glow' : ''}`}>
            <div className="calc-display">
              <div className="calc-expression">
                {firstNum !== null ? `${firstNum} ${operator}` : '\u00a0'}
              </div>
              <div className="calc-value">{display}</div>
            </div>
            <div className="calc-buttons">
              <button className="btn btn-clear" onClick={pressClear}>C</button>
              <button className="btn btn-op btn-placeholder"></button>
              {OPS.map(op => (
                <button
                  key={op}
                  className={`btn btn-op ${operator === op && waitingSecond ? 'active-op' : ''}`}
                  onClick={() => pressOp(op)}
                >
                  {op}
                </button>
              ))}
              {['7','8','9','4','5','6','1','2','3'].map(d => (
                <button key={d} className="btn btn-num" onClick={() => pressDigit(d)}>{d}</button>
              ))}
              <button className="btn btn-num btn-dot" onClick={() => {
                if (!display.includes('.')) setDisplay(d => d + '.');
              }}>.</button>
              <button className="btn btn-zero" onClick={() => pressDigit('0')}>0</button>
              <button className="btn btn-eq" onClick={pressEquals}>=</button>
            </div>
          </div>

          <div className="history-section">
            <h3>計算ログ</h3>
            {history.length === 0 && <p className="empty-hint">計算すると結果がここに表示されます</p>}
            <div className="history-list">
              {history.map((e, i) => (
                <div key={i} className="history-entry">
                  <span className="hist-expr">{e.a} {e.op} {e.b}</span>
                  <span className="hist-eq">=</span>
                  <span className={`hist-result ${e.displayed !== e.expected ? 'wrong' : 'correct'}`}>
                    {e.displayed}
                  </span>
                  <span className="hist-correct">（正: {e.expected}）</span>
                </div>
              ))}
            </div>
          </div>

          {gameState === 'playing' && (
            <div className="guess-section">
              <h3>バグの正体を推理せよ（{difficulty === 'hard' ? '2つ選択' : '1つ選択'}）</h3>
              <div className="rule-list">
                {ALL_BUG_RULES.map(rule => (
                  <label
                    key={rule.id}
                    className={`rule-item ${selectedAnswers.includes(rule.id) ? 'selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedAnswers.includes(rule.id)}
                      onChange={() => toggleAnswer(rule.id)}
                    />
                    <span className="rule-name">{rule.name}</span>
                  </label>
                ))}
              </div>
              <div className="action-row">
                {!showHint && (
                  <button className="hint-btn" onClick={useHint}>
                    ヒントを使う（-2試行）
                  </button>
                )}
                {showHint && (
                  <div className="hint-box">
                    💡 {bugRules[0].description}
                  </div>
                )}
                <button
                  className="submit-btn"
                  disabled={selectedAnswers.length === 0}
                  onClick={submitGuess}
                >
                  これが答えだ！
                </button>
              </div>
            </div>
          )}

          {(gameState === 'solved' || gameState === 'failed') && (
            <div className={`result-panel ${gameState}`}>
              <div className="result-icon">{gameState === 'solved' ? '🎉' : '💀'}</div>
              <div className="result-msg">{resultMsg}</div>
              {gameState === 'solved' && (
                <div className="score-display">スコア: {score}</div>
              )}
              <div className="answer-reveal">
                <strong>バグの正体：</strong>
                {bugRules.map(r => (
                  <div key={r.id} className="answer-item">
                    ✓ {r.name} — {r.description}
                  </div>
                ))}
              </div>
              <div className="result-actions">
                <button className="retry-btn" onClick={() => startGame(difficulty)}>もう一度</button>
                <button className="menu-btn" onClick={() => setScreen('menu')}>難易度選択へ</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
