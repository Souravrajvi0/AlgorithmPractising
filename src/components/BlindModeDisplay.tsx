import React, { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import type { TypedChar } from '@/hooks/useTypingSession';
import { Brain, Keyboard } from 'lucide-react';

interface BlindModeDisplayProps {
  algorithmName: string;
  currentIndex: number;
  typedChars: TypedChar[];
  totalChars: number;
  isStarted: boolean;
}

export const BlindModeDisplay: React.FC<BlindModeDisplayProps> = ({
  algorithmName,
  currentIndex,
  typedChars,
  totalChars,
  isStarted,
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

  // Get the text the user has typed so far
  const typedText = typedChars.map(tc => tc.actual).join('');

  const renderChar = (char: string, index: number) => {
    const typedChar = typedChars[index];
    const isCurrent = index === typedChars.length;

    // Handle special characters for display
    let displayChar = char;
    if (char === '\n') {
      return (
        <React.Fragment key={index}>
          <span className="text-muted-foreground/50">↵</span>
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
          typedChar?.correct && 'typing-char-correct',
          typedChar && !typedChar.correct && 'typing-char-incorrect',
        )}
      >
        {displayChar === ' ' ? '\u00A0' : displayChar}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Blind Mode Header */}
      <div className="flex items-center justify-center gap-3 p-4 bg-primary/10 rounded-lg border border-primary/20">
        <Brain className="w-6 h-6 text-primary animate-pulse" />
        <div className="text-center">
          <p className="text-lg font-semibold text-foreground">Memory Mode</p>
          <p className="text-sm text-muted-foreground">{algorithmName}</p>
        </div>
        <Keyboard className="w-6 h-6 text-primary" />
      </div>

      {/* Typing Area - Shows what user has typed */}
      <div
        ref={containerRef}
        className="font-mono text-lg leading-loose p-6 rounded-lg bg-card/50 border border-border/30 max-h-[400px] min-h-[200px] overflow-y-auto"
      >
        {!isStarted ? (
          <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
            <Brain className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-center">
              Type the algorithm from memory.<br />
              <span className="text-sm">No peeking! Your input will appear here.</span>
            </p>
          </div>
        ) : (
          <pre className="whitespace-pre-wrap">
            {typedText.split('').map((char, index) => renderChar(char, index))}
            <span ref={cursorRef} className="typing-char-current">&nbsp;</span>
          </pre>
        )}
      </div>

      {/* Progress indicator */}
      <div className="text-center text-sm text-muted-foreground">
        <span className="font-mono">{currentIndex}</span>
        <span> / </span>
        <span className="font-mono">{totalChars}</span>
        <span> characters</span>
      </div>
    </div>
  );
};
