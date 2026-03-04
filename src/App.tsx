import { useEffect, useRef, useCallback } from 'react';
import { useTypingTest } from './hooks/useTypingTest';
import { TypingArea } from './components/TypingArea';
import { StatsBar } from './components/StatsBar';
import { Results } from './components/Results';
import './App.css';

function App() {
  const {
    charStates,
    currentIndex,
    isStarted,
    isFinished,
    stats,
    handleKeyDown,
    reset,
  } = useTypingTest();

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  // Re-focus after reset
  const handleRetry = useCallback(() => {
    reset(false);
    setTimeout(() => containerRef.current?.focus(), 50);
  }, [reset]);

  const handleNewTest = useCallback(() => {
    reset(true);
    setTimeout(() => containerRef.current?.focus(), 50);
  }, [reset]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (isFinished) return;
      handleKeyDown(e);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleKeyDown, isFinished]);

  return (
    <div className="app" ref={containerRef} tabIndex={0}>
      <header className="header">
        <h1 className="title">
          <span className="title-icon">⌨</span> typing speed test
        </h1>
      </header>

      <main className="main">
        <StatsBar stats={stats} isStarted={isStarted} />
        <TypingArea
          charStates={charStates}
          currentIndex={currentIndex}
          isFinished={isFinished}
        />
        <div className="controls">
          <button className="btn btn-secondary" onClick={handleNewTest}>
            ↻ New Text
          </button>
        </div>
      </main>

      <footer className="footer">
        <span>tab + enter</span> to restart &nbsp;|&nbsp; start typing to begin
      </footer>

      {isFinished && (
        <Results
          stats={stats}
          charStates={charStates}
          onRetry={handleRetry}
          onNewTest={handleNewTest}
        />
      )}
    </div>
  );
}

export default App;
