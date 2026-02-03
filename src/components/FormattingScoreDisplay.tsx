import React from 'react';
import { cn } from '@/lib/utils';
import type { FormattingScore } from '@/lib/codeQualityValidator';

interface FormattingScoreDisplayProps {
  score: FormattingScore;
  className?: string;
}

export const FormattingScoreDisplay: React.FC<FormattingScoreDisplayProps> = ({
  score,
  className,
}) => {
  const getScoreColor = (value: number) => {
    if (value >= 90) return 'text-green-500';
    if (value >= 70) return 'text-yellow-500';
    return 'text-destructive';
  };

  const getProgressColor = (value: number) => {
    if (value >= 90) return 'bg-green-500';
    if (value >= 70) return 'bg-yellow-500';
    return 'bg-destructive';
  };

  const scores = [
    { label: 'Spacing', value: score.spacing },
    { label: 'Indentation', value: score.indentation },
    { label: 'Braces Style', value: score.bracesStyle },
    { label: 'Capitalization', value: score.capitalization },
    { label: 'Naming', value: score.namingConventions },
  ];

  return (
    <div className={cn("glass-card p-5", className)}>
      <h3 className="font-semibold text-foreground mb-4">📊 Formatting Score</h3>
      
      {/* Overall Score */}
      <div className="text-center mb-6">
        <div className={cn(
          "text-5xl font-mono font-bold mb-1",
          getScoreColor(score.overall)
        )}>
          {score.overall}%
        </div>
        <div className="text-sm text-muted-foreground">Code Quality Score</div>
        <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className={cn("h-full transition-all duration-500", getProgressColor(score.overall))}
            style={{ width: `${score.overall}%` }}
          />
        </div>
      </div>

      {/* Individual Scores */}
      <div className="space-y-3">
      {scores.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">{item.label}</span>
              <span className={cn("font-mono font-medium", getScoreColor(item.value))}>
                {item.value}%
              </span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-300", getProgressColor(item.value))}
                style={{ width: `${item.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
