import type { TypingStats, CharState } from '../hooks/useTypingTest';
import './Results.css';

interface Props {
  stats: TypingStats;
  charStates: CharState[];
  onRetry: () => void;
  onNewTest: () => void;
}

export function Results({ stats, charStates, onRetry, onNewTest }: Props) {
  const mistakeIndices = charStates
    .map((cs, i) => (cs.status === 'incorrect' ? i : -1))
    .filter(i => i !== -1);

  return (
    <div className="results-overlay">
      <div className="results-card">
        <h2 className="results-title">Results</h2>

        <div className="results-grid">
          <div className="result-item primary">
            <span className="result-value">{stats.wpm}</span>
            <span className="result-label">WPM</span>
          </div>
          <div className="result-item">
            <span className="result-value">{stats.accuracy.toFixed(1)}%</span>
            <span className="result-label">Accuracy</span>
          </div>
          <div className="result-item">
            <span className="result-value">{stats.timeElapsed.toFixed(1)}s</span>
            <span className="result-label">Time</span>
          </div>
          <div className="result-item">
            <span className="result-value">{stats.incorrectChars}</span>
            <span className="result-label">Mistakes</span>
          </div>
        </div>

        {mistakeIndices.length > 0 && (
          <div className="mistakes-section">
            <h3>Mistakes</h3>
            <div className="mistakes-list">
              {mistakeIndices.slice(0, 20).map(i => (
                <span key={i} className="mistake-char">
                  <span className="mistake-expected">{charStates[i].char === ' ' ? '␣' : charStates[i].char}</span>
                  <span className="mistake-pos">pos {i + 1}</span>
                </span>
              ))}
              {mistakeIndices.length > 20 && (
                <span className="mistake-more">+{mistakeIndices.length - 20} more</span>
              )}
            </div>
          </div>
        )}

        <div className="results-actions">
          <button className="btn btn-secondary" onClick={onRetry}>
            Try Again
          </button>
          <button className="btn btn-primary" onClick={onNewTest}>
            New Test
          </button>
        </div>
      </div>
    </div>
  );
}
