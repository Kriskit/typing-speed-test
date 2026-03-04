import { useState, useCallback, useRef, useEffect } from 'react';
import { paragraphs } from '../data/paragraphs';

export interface TypingStats {
  wpm: number;
  accuracy: number;
  timeElapsed: number;
  grossWpm: number;
  netWpm: number;
  totalChars: number;
  correctChars: number;
  incorrectChars: number;
}

export interface CharState {
  char: string;
  status: 'pending' | 'correct' | 'incorrect';
}

function getRandomParagraph(exclude?: string): string {
  const filtered = exclude ? paragraphs.filter(p => p !== exclude) : paragraphs;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function useTypingTest() {
  const [targetText, setTargetText] = useState(() => getRandomParagraph());
  const [charStates, setCharStates] = useState<CharState[]>(() =>
    targetText.split('').map(char => ({ char, status: 'pending' as const }))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats>({
    wpm: 0, accuracy: 100, timeElapsed: 0,
    grossWpm: 0, netWpm: 0, totalChars: 0,
    correctChars: 0, incorrectChars: 0,
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const charStatesRef = useRef(charStates);
  const currentIndexRef = useRef(currentIndex);

  useEffect(() => {
    charStatesRef.current = charStates;
  }, [charStates]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  const calculateStats = useCallback((
    states: CharState[],
    idx: number,
    start: number,
  ): TypingStats => {
    const now = Date.now();
    const timeElapsed = (now - start) / 1000;
    const timeMin = timeElapsed / 60;

    let correct = 0;
    let incorrect = 0;
    for (let i = 0; i < idx; i++) {
      if (states[i].status === 'correct') correct++;
      else if (states[i].status === 'incorrect') incorrect++;
    }

    const totalChars = idx;
    const grossWpm = timeMin > 0 ? (totalChars / 5) / timeMin : 0;
    const netWpm = Math.max(0, timeMin > 0 ? grossWpm - (incorrect / timeMin) : 0);
    const accuracy = totalChars > 0 ? (correct / totalChars) * 100 : 100;

    return {
      wpm: Math.round(netWpm),
      accuracy: Math.round(accuracy * 10) / 10,
      timeElapsed: Math.round(timeElapsed * 10) / 10,
      grossWpm: Math.round(grossWpm),
      netWpm: Math.round(netWpm),
      totalChars,
      correctChars: correct,
      incorrectChars: incorrect,
    };
  }, []);

  const startTimer = useCallback((start: number) => {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => {
      setStats(calculateStats(charStatesRef.current, currentIndexRef.current, start));
    }, 200);
  }, [calculateStats]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Tab' || e.key === 'Escape') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      setCurrentIndex(prev => {
        if (prev <= 0) return 0;
        const newIdx = prev - 1;
        setCharStates(states => {
          const next = [...states];
          next[newIdx] = { ...next[newIdx], status: 'pending' };
          return next;
        });
        return newIdx;
      });
      return;
    }

    if (e.key.length !== 1) return;
    e.preventDefault();

    setCurrentIndex(prev => {
      if (prev >= targetText.length) return prev;

      if (!isStarted) {
        const now = Date.now();
        setIsStarted(true);
        setStartTime(now);
        startTimer(now);
      }

      const isCorrect = e.key === targetText[prev];
      setCharStates(states => {
        const next = [...states];
        next[prev] = { ...next[prev], status: isCorrect ? 'correct' : 'incorrect' };
        return next;
      });

      const newIdx = prev + 1;

      if (newIdx >= targetText.length) {
        const now = Date.now();
        setEndTime(now);
        setIsFinished(true);
        stopTimer();
        // Final stats calc
        setCharStates(states => {
          const finalStates = [...states];
          finalStates[prev] = { ...finalStates[prev], status: isCorrect ? 'correct' : 'incorrect' };
          const start = startTime ?? now;
          setStats(calculateStats(finalStates, newIdx, start));
          return finalStates;
        });
      }

      return newIdx;
    });
  }, [targetText, isStarted, startTimer, stopTimer, startTime, calculateStats]);

  const reset = useCallback((newText?: boolean) => {
    stopTimer();
    const text = newText ? getRandomParagraph(targetText) : targetText;
    setTargetText(text);
    setCharStates(text.split('').map(char => ({ char, status: 'pending' as const })));
    setCurrentIndex(0);
    setIsStarted(false);
    setIsFinished(false);
    setStartTime(null);
    setEndTime(null);
    setStats({
      wpm: 0, accuracy: 100, timeElapsed: 0,
      grossWpm: 0, netWpm: 0, totalChars: 0,
      correctChars: 0, incorrectChars: 0,
    });
  }, [stopTimer, targetText]);

  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  return {
    targetText,
    charStates,
    currentIndex,
    isStarted,
    isFinished,
    startTime,
    endTime,
    stats,
    handleKeyDown,
    reset,
  };
}
