import React from 'react';
import type { CharacterMistake, KeywordMistake } from '@/types';

interface MistakeChartsProps {
  characterMistakes: CharacterMistake[];
  keywordMistakes: KeywordMistake[];
  indentationErrors: number;
  bracketErrors: number;
}

export const MistakeCharts: React.FC<MistakeChartsProps> = ({
  characterMistakes,
  keywordMistakes,
  indentationErrors,
  bracketErrors,
}) => {
  const maxCharCount = Math.max(...characterMistakes.map(m => m.count), 1);
  const maxKeywordCount = Math.max(...keywordMistakes.map(m => m.count), 1);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Character Mistakes */}
      <div className="glass-card p-5">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-destructive" />
          Most Mistyped Characters
        </h4>
        {characterMistakes.length === 0 ? (
          <p className="text-muted-foreground text-sm">No character mistakes!</p>
        ) : (
          <div className="space-y-2">
            {characterMistakes.slice(0, 8).map((m, i) => (
              <div key={i} className="flex items-center gap-3">
                <code className="w-8 h-8 flex items-center justify-center bg-background rounded font-mono text-sm border border-border">
                  {m.char === ' ' ? '␣' : m.char === '\n' ? '↵' : m.char}
                </code>
                <div className="flex-1 h-2 bg-background rounded-full overflow-hidden">
                  <div
                    className="h-full bg-destructive/70 rounded-full transition-all"
                    style={{ width: `${(m.count / maxCharCount) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-muted-foreground w-8 text-right">
                  {m.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Keyword Mistakes */}
      <div className="glass-card p-5">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent" />
          Mistyped Keywords
        </h4>
        {keywordMistakes.length === 0 ? (
          <p className="text-muted-foreground text-sm">No keyword mistakes!</p>
        ) : (
          <div className="space-y-2">
            {keywordMistakes.slice(0, 8).map((m, i) => (
              <div key={i} className="flex items-center gap-3">
                <code className="min-w-[80px] px-2 py-1 bg-background rounded font-mono text-xs border border-border truncate">
                  {m.keyword}
                </code>
                <div className="flex-1 h-2 bg-background rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent/70 rounded-full transition-all"
                    style={{ width: `${(m.count / maxKeywordCount) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-muted-foreground w-8 text-right">
                  {m.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Special Errors */}
      <div className="md:col-span-2 grid grid-cols-2 gap-4">
        <div className="glass-card p-4 text-center">
          <div className="text-3xl font-mono font-bold text-foreground mb-1">
            {indentationErrors}
          </div>
          <div className="text-sm text-muted-foreground">Indentation Errors</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-3xl font-mono font-bold text-foreground mb-1">
            {bracketErrors}
          </div>
          <div className="text-sm text-muted-foreground">Bracket/Symbol Errors</div>
        </div>
      </div>
    </div>
  );
};
