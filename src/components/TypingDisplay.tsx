import React, { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import type { TypedChar } from '@/hooks/useTypingSession';

interface TypingDisplayProps {
  targetText: string;
  currentIndex: number;
  typedChars: TypedChar[];
}

export const TypingDisplay: React.FC<TypingDisplayProps> = ({
  targetText,
  currentIndex,
  typedChars,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);

  // Auto-scroll to keep cursor in view
  useEffect(() => {
    if (cursorRef.current && containerRef.current) {
      const cursor = cursorRef.current;
      const container = containerRef.current;
      const cursorRect = cursor.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      if (cursorRect.bottom > containerRect.bottom - 50) {
        container.scrollTop += 30;
      }
    }
  }, [currentIndex]);

  const renderChar = (char: string, index: number) => {
    const typedChar = typedChars[index];
    const isCurrent = index === currentIndex;
    const isTyped = index < currentIndex;

    // Handle special characters for display
    let displayChar = char;
    if (char === ' ') {
      displayChar = '\u00A0';
    } else if (char === '\n') {
      return (
        <React.Fragment key={index}>
          <span
            ref={isCurrent ? cursorRef : undefined}
            className={cn(
              'typing-char',
              isTyped && typedChar?.correct && 'typing-char-correct',
              isTyped && !typedChar?.correct && 'typing-char-incorrect',
              isCurrent && 'typing-char-current',
              !isTyped && !isCurrent && 'typing-char-pending'
            )}
          >
            ↵
          </span>
          <br />
        </React.Fragment>
      );
    }

    return (
      <span
        key={index}
        ref={isCurrent ? cursorRef : undefined}
        className={cn(
          'typing-char',
          isTyped && typedChar?.correct && 'typing-char-correct',
          isTyped && !typedChar?.correct && 'typing-char-incorrect',
          isCurrent && 'typing-char-current',
          !isTyped && !isCurrent && 'typing-char-pending'
        )}
      >
        {displayChar}
      </span>
    );
  };

  return (
    <div
      ref={containerRef}
      className="font-mono text-lg leading-loose p-6 rounded-lg bg-card/50 border border-border/30 max-h-[500px] overflow-y-auto"
    >
      <pre className="whitespace-pre-wrap">
        {targetText.split('').map((char, index) => renderChar(char, index))}
      </pre>
    </div>
  );
};
