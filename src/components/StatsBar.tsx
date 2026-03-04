import type { TypingStats } from '../hooks/useTypingTest';
import './StatsBar.css';

interface Props {
  stats: TypingStats;
  isStarted: boolean;
}

export function StatsBar({ stats, isStarted }: Props) {
  return (
    <div className="stats-bar">
      <div className="stat">
        <span className="stat-value">{isStarted ? stats.wpm : 0}</span>
        <span className="stat-label">WPM</span>
      </div>
      <div className="stat">
        <span className="stat-value">{isStarted ? stats.accuracy.toFixed(1) : '100.0'}%</span>
        <span className="stat-label">Accuracy</span>
      </div>
      <div className="stat">
        <span className="stat-value">{isStarted ? stats.timeElapsed.toFixed(1) : '0.0'}s</span>
        <span className="stat-label">Time</span>
      </div>
      <div className="stat">
        <span className="stat-value">{stats.incorrectChars}</span>
        <span className="stat-label">Errors</span>
      </div>
    </div>
  );
}
