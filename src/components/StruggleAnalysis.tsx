import React from 'react';
import { Brain, TrendingUp, Activity, Zap, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import type { EventSummary, ErrorCategory } from '@/types';

interface StruggleAnalysisProps {
  eventSummary: EventSummary;
  algorithmName: string;
}

const CATEGORY_LABELS: Record<ErrorCategory, string> = {
  spacing: 'Spacing',
  brace: 'Braces',
  keyword: 'Keywords',
  operator: 'Operators',
  indentation: 'Indentation',
  typo: 'Typos',
};

const CATEGORY_COLORS: Record<ErrorCategory, string> = {
  spacing: 'text-blue-500',
  brace: 'text-purple-500',
  keyword: 'text-orange-500',
  operator: 'text-green-500',
  indentation: 'text-yellow-500',
  typo: 'text-red-500',
};

export const StruggleAnalysis: React.FC<StruggleAnalysisProps> = ({
  eventSummary,
  algorithmName,
}) => {
  const {
    rawMistakesTotal,
    recoveredMistakesTotal,
    finalMistakesTotal,
    recoveryRate,
    totalBackspaces,
    categories,
    habitStrengths,
  } = eventSummary;

  // Find top correction categories
  const topCategories = (Object.entries(categories) as [ErrorCategory, typeof categories[ErrorCategory]][])
    .filter(([_, stats]) => stats.raw > 0)
    .sort((a, b) => b[1].raw - a[1].raw)
    .slice(0, 4);

  // Get habit strength interpretation
  const getHabitInterpretation = (strength: number) => {
    if (strength >= 95) return { label: 'Automatic', color: 'text-green-500' };
    if (strength >= 80) return { label: 'Strong', color: 'text-blue-500' };
    if (strength >= 60) return { label: 'Developing', color: 'text-yellow-500' };
    return { label: 'Weak', color: 'text-red-500' };
  };

  // Generate behavioral insight
  const generateInsight = () => {
    if (rawMistakesTotal === 0) {
      return "Perfect session! Your typing was clean with no corrections needed.";
    }
    
    if (recoveryRate === 100) {
      return `You achieved 100% final accuracy, but your typing shows ${rawMistakesTotal} correction${rawMistakesTotal > 1 ? 's' : ''}. This means correctness is conscious, not yet automatic.`;
    }
    
    if (recoveryRate >= 80) {
      return `You caught and fixed most of your mistakes (${recoveryRate}% recovery). Focus on preventing these errors to build automatic habits.`;
    }
    
    return `Your recovery rate is ${recoveryRate}%. Practice slowly and deliberately to reduce initial mistakes.`;
  };

  // Get weakest category
  const weakestCategory = (Object.entries(habitStrengths) as [ErrorCategory, number][])
    .filter(([cat]) => categories[cat].raw > 0)
    .sort((a, b) => a[1] - b[1])[0];

  return (
    <div className="space-y-6">
      {/* High-Level Summary */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-lg flex items-center gap-2 mb-4">
          <Brain className="w-5 h-5 text-primary" />
          🧠 Typing Behavior Overview — {algorithmName}
        </h3>
        
        {/* Mistake Timeline */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-destructive/10 rounded-lg">
            <div className="flex items-center justify-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-sm text-muted-foreground">Raw Mistakes</span>
            </div>
            <div className="text-3xl font-mono font-bold text-destructive">{rawMistakesTotal}</div>
            <div className="text-xs text-muted-foreground mt-1">Initially typed wrong</div>
          </div>
          
          <div className="text-center p-4 bg-primary/10 rounded-lg">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">Recovered</span>
            </div>
            <div className="text-3xl font-mono font-bold text-primary">{recoveredMistakesTotal}</div>
            <div className="text-xs text-muted-foreground mt-1">Fixed via backspace</div>
          </div>
          
          <div className="text-center p-4 bg-accent/10 rounded-lg">
            <div className="flex items-center justify-center gap-2 mb-2">
              <XCircle className="w-4 h-4 text-accent" />
              <span className="text-sm text-muted-foreground">Unfixed</span>
            </div>
            <div className="text-3xl font-mono font-bold text-accent">{finalMistakesTotal}</div>
            <div className="text-xs text-muted-foreground mt-1">Still in final output</div>
          </div>
        </div>
        
        {/* Recovery Rate Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Recovery Rate
            </span>
            <span className="text-lg font-mono font-bold text-primary">{recoveryRate}%</span>
          </div>
          <Progress value={recoveryRate} className="h-3" />
        </div>
        
        {/* Backspace Count */}
        <div className="flex items-center justify-between text-sm text-muted-foreground border-t border-border pt-3">
          <span>Total backspaces pressed:</span>
          <span className="font-mono font-medium text-foreground">{totalBackspaces}</span>
        </div>
        
        {/* Insight */}
        <p className="mt-4 text-sm text-muted-foreground italic border-l-2 border-primary pl-3">
          {generateInsight()}
        </p>
      </div>

      {/* Category Breakdown */}
      {topCategories.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="font-semibold text-lg flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-accent" />
            🔍 Mistake Breakdown
          </h3>
          
          <div className="space-y-4">
            {topCategories.map(([category, stats]) => (
              <div key={category} className="border border-border rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-medium ${CATEGORY_COLORS[category]}`}>
                    {CATEGORY_LABELS[category]}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Habit Strength: {habitStrengths[category]}%
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="text-center p-2 bg-muted rounded">
                    <div className="font-mono font-bold">{stats.raw}</div>
                    <div className="text-xs text-muted-foreground">Raw</div>
                  </div>
                  <div className="text-center p-2 bg-primary/10 rounded">
                    <div className="font-mono font-bold text-primary">{stats.recovered}</div>
                    <div className="text-xs text-muted-foreground">Fixed</div>
                  </div>
                  <div className="text-center p-2 bg-destructive/10 rounded">
                    <div className="font-mono font-bold text-destructive">{stats.final}</div>
                    <div className="text-xs text-muted-foreground">Unfixed</div>
                  </div>
                </div>
                
                {stats.recovered === stats.raw && stats.raw > 0 && (
                  <p className="text-xs text-muted-foreground mt-2">
                    ✓ All {stats.raw} mistake{stats.raw > 1 ? 's' : ''} corrected
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Habit Strength Scores */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-lg flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-yellow-500" />
          💪 Habit Strength Scores
        </h3>
        
        <p className="text-sm text-muted-foreground mb-4">
          Higher scores mean the skill is automatic. Lower scores indicate conscious effort needed.
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {(Object.entries(habitStrengths) as [ErrorCategory, number][])
            .filter(([cat]) => categories[cat].raw > 0 || habitStrengths[cat] < 95)
            .map(([category, strength]) => {
              const interpretation = getHabitInterpretation(strength);
              return (
                <div key={category} className="p-3 bg-muted rounded-lg text-center">
                  <div className={`text-2xl font-mono font-bold ${interpretation.color}`}>
                    {strength}%
                  </div>
                  <div className="text-sm font-medium">{CATEGORY_LABELS[category]}</div>
                  <div className={`text-xs ${interpretation.color}`}>{interpretation.label}</div>
                </div>
              );
            })}
        </div>
        
        {weakestCategory && weakestCategory[1] < 80 && (
          <p className="mt-4 text-sm text-muted-foreground border-t border-border pt-3">
            <strong>Focus area:</strong> {CATEGORY_LABELS[weakestCategory[0]]} is your weakest muscle-memory area at {weakestCategory[1]}%.
            Practice writing these cleanly without backspacing.
          </p>
        )}
      </div>
    </div>
  );
};
