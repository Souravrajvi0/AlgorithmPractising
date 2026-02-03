import React from 'react';
import { AlertTriangle, Keyboard, Code, Pause, Brain, Lightbulb, Activity } from 'lucide-react';
import type { MistakeAnalysis, BlindModeAnalysis, EventSummary, ErrorCategory } from '@/types';
import type { PauseInfo } from '@/hooks/useTypingSession';

interface MistakeSummaryProps {
  algorithmName: string;
  mistakes: MistakeAnalysis;
  blindAnalysis?: BlindModeAnalysis;
  pauseInfos: PauseInfo[];
  suggestions: string[];
  eventSummary?: EventSummary;
}

const CATEGORY_LABELS: Record<ErrorCategory, string> = {
  spacing: 'Spacing',
  brace: 'Braces',
  keyword: 'Keywords',
  operator: 'Operators',
  indentation: 'Indentation',
  typo: 'Typos',
};

export const MistakeSummary: React.FC<MistakeSummaryProps> = ({
  algorithmName,
  mistakes,
  blindAnalysis,
  pauseInfos,
  suggestions,
  eventSummary,
}) => {
  const longestPause = pauseInfos.length > 0 
    ? Math.max(...pauseInfos.map(p => p.durationMs)) 
    : 0;
  
  const longestPauseLine = pauseInfos.length > 0
    ? pauseInfos.find(p => p.durationMs === longestPause)
    : null;

  // Generate enhanced suggestions based on event summary
  const getEnhancedSuggestions = () => {
    if (!eventSummary) return suggestions;
    
    const enhancedTips = [...suggestions];
    const { categories, recoveryRate, totalBackspaces } = eventSummary;
    
    // Add correction-based insights
    if (categories.spacing.raw > 0 && categories.spacing.recovered === categories.spacing.raw) {
      enhancedTips.unshift(`You corrected ${categories.spacing.raw} spacing mistake${categories.spacing.raw > 1 ? 's' : ''}. Practice writing operators and commas with proper spacing to make it automatic.`);
    }
    
    if (categories.brace.raw > 0) {
      const braceTip = categories.brace.recovered === categories.brace.raw
        ? `All ${categories.brace.raw} brace mistake${categories.brace.raw > 1 ? 's were' : ' was'} corrected. Brace placement needs more muscle memory.`
        : `${categories.brace.final} brace mistake${categories.brace.final > 1 ? 's' : ''} remained unfixed. Focus on brace matching.`;
      enhancedTips.unshift(braceTip);
    }
    
    if (totalBackspaces > 20) {
      enhancedTips.push(`You pressed backspace ${totalBackspaces} times. Slow down and type more deliberately.`);
    }
    
    if (recoveryRate >= 90 && eventSummary.rawMistakesTotal > 0) {
      enhancedTips.push(`Your ${recoveryRate}% recovery rate shows good awareness, but these patterns indicate habits aren't fully automatic yet.`);
    }
    
    return enhancedTips.slice(0, 6);
  };

  const enhancedSuggestions = getEnhancedSuggestions();

  return (
    <div className="glass-card p-5 space-y-6">
      <h3 className="font-semibold text-lg flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-destructive" />
        🔍 Mistake Summary — {algorithmName}
      </h3>

      {/* Event-Level Summary (if available) */}
      {eventSummary && eventSummary.rawMistakesTotal > 0 && (
        <div className="bg-muted/50 rounded-lg p-4">
          <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-primary" />
            Typing Struggle Analysis
          </h4>
          <div className="grid grid-cols-3 gap-2 text-center text-sm mb-3">
            <div className="p-2 bg-destructive/10 rounded">
              <div className="font-mono font-bold text-destructive">{eventSummary.rawMistakesTotal}</div>
              <div className="text-xs text-muted-foreground">Raw mistakes</div>
            </div>
            <div className="p-2 bg-primary/10 rounded">
              <div className="font-mono font-bold text-primary">{eventSummary.recoveredMistakesTotal}</div>
              <div className="text-xs text-muted-foreground">Corrected</div>
            </div>
            <div className="p-2 bg-accent/10 rounded">
              <div className="font-mono font-bold text-accent">{eventSummary.finalMistakesTotal}</div>
              <div className="text-xs text-muted-foreground">Unfixed</div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Recovery Rate: <span className="text-primary font-mono">{eventSummary.recoveryRate}%</span>
            {' • '}Backspaces: <span className="font-mono">{eventSummary.totalBackspaces}</span>
          </p>
          
          {/* Most corrected categories */}
          {Object.entries(eventSummary.categories)
            .filter(([_, stats]) => stats.raw > 0)
            .sort((a, b) => b[1].raw - a[1].raw)
            .slice(0, 3)
            .length > 0 && (
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">Most corrections were for:</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(eventSummary.categories)
                  .filter(([_, stats]) => stats.raw > 0)
                  .sort((a, b) => b[1].raw - a[1].raw)
                  .slice(0, 3)
                  .map(([cat, stats]) => (
                    <span key={cat} className="text-xs px-2 py-1 bg-muted rounded">
                      {CATEGORY_LABELS[cat as ErrorCategory]}: {stats.raw} ({stats.recovered} fixed)
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Character Mistakes */}
      {mistakes.characterMistakes.length > 0 && (
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
            <Keyboard className="w-4 h-4 text-primary" />
            Character Mistakes (Final)
          </h4>
          <div className="flex flex-wrap gap-2">
            {mistakes.characterMistakes.slice(0, 8).map((m, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-1 bg-destructive/10 text-destructive rounded text-sm font-mono"
              >
                {m.char === ' ' ? '␣' : m.char === '\n' ? '↵' : m.char}
                <span className="text-xs opacity-70">({m.count})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Keyword Mistakes */}
      {mistakes.keywordMistakes.length > 0 && (
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
            <Code className="w-4 h-4 text-accent" />
            Keyword Mistakes (Final)
          </h4>
          <div className="flex flex-wrap gap-2">
            {mistakes.keywordMistakes.slice(0, 6).map((m, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-1 bg-accent/10 text-accent rounded text-sm font-mono"
              >
                {m.keyword}
                <span className="text-xs opacity-70">({m.count})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Lines Struggled */}
      {mistakes.lineMistakes.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-2">Lines Struggled (Final)</h4>
          <div className="flex flex-wrap gap-2">
            {mistakes.lineMistakes.slice(0, 5).map((m, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-1 bg-muted text-foreground rounded text-sm"
              >
                Line {m.lineNumber}
                <span className="text-xs text-muted-foreground">({m.errorCount} errors)</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Pause Analysis */}
      {pauseInfos.length > 0 && (
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
            <Pause className="w-4 h-4 text-muted-foreground" />
            Hesitation Points
          </h4>
          <div className="text-sm text-muted-foreground">
            <p>
              Biggest Pause: <span className="text-foreground font-mono">{(longestPause / 1000).toFixed(1)}s</span>
              {longestPauseLine && (
                <> on line {longestPauseLine.lineNumber}</>
              )}
            </p>
            <p className="mt-1">Total pauses ({'>'}1.5s): {pauseInfos.length}</p>
          </div>
        </div>
      )}

      {/* Blind Mode Memory Score */}
      {blindAnalysis && (
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
            <Brain className="w-4 h-4 text-primary" />
            Memory Strength (Blind Mode)
          </h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-primary/10 rounded p-2">
              <div className="text-2xl font-mono font-bold text-primary">{blindAnalysis.lineRecallRate}%</div>
              <div className="text-xs text-muted-foreground">Line Recall Rate</div>
            </div>
            <div className="bg-muted rounded p-2">
              <div className="text-lg font-mono font-bold">{blindAnalysis.forgottenLines.length}</div>
              <div className="text-xs text-muted-foreground">Forgotten Lines</div>
            </div>
          </div>
          {blindAnalysis.forgottenLines.length > 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              You forgot lines: {blindAnalysis.forgottenLines.join(', ')}
            </p>
          )}
          {blindAnalysis.invertedConditionLines.length > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              You inverted conditions on lines: {blindAnalysis.invertedConditionLines.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Suggestions */}
      {enhancedSuggestions.length > 0 && (
        <div className="border-t border-border pt-4">
          <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
            <Lightbulb className="w-4 h-4 text-yellow-500" />
            🧠 Personalized Advice
          </h4>
          <ul className="space-y-2">
            {enhancedSuggestions.map((suggestion, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-primary">•</span>
                {suggestion}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
