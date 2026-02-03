import React, { useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { TypingSession, Algorithm } from '@/types';

interface LineStruggleHeatmapProps {
  sessions: TypingSession[];
  algorithms: Algorithm[];
}

export const LineStruggleHeatmap: React.FC<LineStruggleHeatmapProps> = ({ sessions, algorithms }) => {
  const [selectedAlgorithm, setSelectedAlgorithm] = React.useState<string>('all');
  
  const filteredSessions = useMemo(() => {
    if (selectedAlgorithm === 'all') return sessions;
    return sessions.filter(s => s.algorithmId === selectedAlgorithm);
  }, [sessions, selectedAlgorithm]);

  // Build heatmap data: for each line number, count errors across sessions
  const heatmapData = useMemo(() => {
    const lineErrorCounts: Record<number, { errors: number; sessions: number }> = {};
    
    filteredSessions.forEach(session => {
      session.mistakes.lineMistakes.forEach(lm => {
        if (!lineErrorCounts[lm.lineNumber]) {
          lineErrorCounts[lm.lineNumber] = { errors: 0, sessions: 0 };
        }
        lineErrorCounts[lm.lineNumber].errors += lm.errorCount;
        lineErrorCounts[lm.lineNumber].sessions += 1;
      });
    });
    
    return Object.entries(lineErrorCounts)
      .map(([line, data]) => ({
        line: parseInt(line),
        totalErrors: data.errors,
        sessionCount: data.sessions,
        avgErrors: data.errors / data.sessions,
      }))
      .sort((a, b) => b.totalErrors - a.totalErrors)
      .slice(0, 15);
  }, [filteredSessions]);

  const maxErrors = Math.max(...heatmapData.map(d => d.totalErrors), 1);

  if (heatmapData.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No line-level mistake data available
      </div>
    );
  }

  const getHeatColor = (errors: number) => {
    const intensity = errors / maxErrors;
    if (intensity > 0.7) return 'bg-destructive/80';
    if (intensity > 0.4) return 'bg-destructive/50';
    if (intensity > 0.2) return 'bg-destructive/30';
    return 'bg-destructive/15';
  };

  return (
    <div className="space-y-4">
      {/* Algorithm Filter */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Filter by algorithm:</span>
        <Select value={selectedAlgorithm} onValueChange={setSelectedAlgorithm}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All algorithms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Algorithms</SelectItem>
            {algorithms.map(algo => (
              <SelectItem key={algo.id} value={algo.id}>{algo.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Heatmap Grid */}
      <div className="space-y-2">
        {heatmapData.map((item) => (
          <div key={item.line} className="flex items-center gap-3">
            <span className="text-sm font-mono text-muted-foreground w-16">
              Line {item.line}
            </span>
            <div className="flex-1 flex items-center gap-2">
              <div 
                className={`h-8 rounded ${getHeatColor(item.totalErrors)} transition-all`}
                style={{ width: `${(item.totalErrors / maxErrors) * 100}%`, minWidth: '20px' }}
              />
              <span className="text-sm text-muted-foreground">
                {item.totalErrors} errors ({item.sessionCount} session{item.sessionCount > 1 ? 's' : ''})
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 pt-4 border-t border-border">
        <span className="text-xs text-muted-foreground">Error Intensity:</span>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-destructive/15" />
          <span className="text-xs text-muted-foreground">Low</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-destructive/50" />
          <span className="text-xs text-muted-foreground">Medium</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-destructive/80" />
          <span className="text-xs text-muted-foreground">High</span>
        </div>
      </div>
    </div>
  );
};
