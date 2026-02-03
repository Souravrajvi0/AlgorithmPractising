import React from 'react';
import type { LineMistake } from '@/types';

interface ErrorHeatmapProps {
  lineMistakes: LineMistake[];
  maxErrors?: number;
}

export const ErrorHeatmap: React.FC<ErrorHeatmapProps> = ({ lineMistakes, maxErrors }) => {
  if (lineMistakes.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        No errors! Perfect typing 🎉
      </div>
    );
  }

  const max = maxErrors || Math.max(...lineMistakes.map(l => l.errorCount));

  const getHeatColor = (errorCount: number) => {
    const intensity = errorCount / max;
    if (intensity > 0.7) return 'bg-red-500/40 border-red-500/60';
    if (intensity > 0.4) return 'bg-orange-500/30 border-orange-500/50';
    return 'bg-yellow-500/20 border-yellow-500/40';
  };

  return (
    <div className="space-y-2 max-h-[300px] overflow-y-auto">
      {lineMistakes.slice(0, 10).map((line) => (
        <div
          key={line.lineNumber}
          className={`p-3 rounded-lg border ${getHeatColor(line.errorCount)} transition-colors`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-foreground">
              Line {line.lineNumber}
            </span>
            <span className="text-xs font-mono text-destructive">
              {line.errorCount} error{line.errorCount > 1 ? 's' : ''}
            </span>
          </div>
          <code className="text-xs font-mono text-muted-foreground block truncate">
            {line.lineContent}
          </code>
        </div>
      ))}
    </div>
  );
};
