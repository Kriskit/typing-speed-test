import { useEffect, useRef } from 'react';
import type { CharState } from '../hooks/useTypingTest';
import './TypingArea.css';

interface Props {
  charStates: CharState[];
  currentIndex: number;
  isFinished: boolean;
}

export function TypingArea({ charStates, currentIndex, isFinished }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (cursorRef.current && containerRef.current) {
      const cursor = cursorRef.current;
      const container = containerRef.current;
      const cursorRect = cursor.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      if (cursorRect.top < containerRect.top || cursorRect.bottom > containerRect.bottom) {
        cursor.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  }, [currentIndex]);

  return (
    <div className="typing-area" ref={containerRef}>
      <div className="text-display">
        {charStates.map((cs, i) => {
          const isCurrent = i === currentIndex && !isFinished;
          return (
            <span
              key={i}
              ref={isCurrent ? cursorRef : undefined}
              className={`char ${cs.status}${isCurrent ? ' current' : ''}`}
            >
              {cs.char}
            </span>
          );
        })}
      </div>
      {!isFinished && currentIndex === 0 && (
        <div className="hint">Start typing to begin...</div>
      )}
    </div>
  );
}
