import React, { useMemo } from 'react';
import { Sparkles, TrendingUp, TrendingDown, AlertTriangle, Target } from 'lucide-react';
import type { TypingSession } from '@/types';

interface AiInsightsProps {
  sessions: TypingSession[];
}

export const AiInsights: React.FC<AiInsightsProps> = ({ sessions }) => {
  const insights = useMemo(() => {
    if (sessions.length < 2) return [];
    
    const result: { icon: React.ReactNode; text: string; type: 'positive' | 'neutral' | 'warning' }[] = [];
    
    // Sort sessions by date
    const sorted = [...sessions].sort((a, b) => a.completedAt - b.completedAt);
    const recentSessions = sorted.slice(-10);
    const olderSessions = sorted.slice(0, -10);
    
    // Analyze WPM trend
    if (recentSessions.length >= 3) {
      const recentAvgWpm = recentSessions.reduce((s, sess) => s + sess.netWpm, 0) / recentSessions.length;
      const firstHalfWpm = recentSessions.slice(0, Math.floor(recentSessions.length / 2))
        .reduce((s, sess) => s + sess.netWpm, 0) / Math.floor(recentSessions.length / 2);
      const secondHalfWpm = recentSessions.slice(Math.floor(recentSessions.length / 2))
        .reduce((s, sess) => s + sess.netWpm, 0) / Math.ceil(recentSessions.length / 2);
      
      if (secondHalfWpm > firstHalfWpm * 1.1) {
        result.push({
          icon: <TrendingUp className="w-4 h-4 text-green-500" />,
          text: `Your typing speed improved by ${Math.round(((secondHalfWpm - firstHalfWpm) / firstHalfWpm) * 100)}% in recent sessions!`,
          type: 'positive',
        });
      }
    }
    
    // Analyze spacing habit
    const sessionsWithEvents = sessions.filter(s => s.eventSummary);
    if (sessionsWithEvents.length >= 3) {
      const spacingErrors = sessionsWithEvents.reduce((s, sess) => 
        s + (sess.eventSummary?.categories?.spacing?.raw || 0), 0);
      const totalErrors = sessionsWithEvents.reduce((s, sess) => 
        s + (sess.eventSummary?.rawMistakesTotal || 0), 0);
      
      if (totalErrors > 0 && spacingErrors / totalErrors > 0.3) {
        result.push({
          icon: <AlertTriangle className="w-4 h-4 text-yellow-500" />,
          text: `Spacing accounts for ${Math.round((spacingErrors / totalErrors) * 100)}% of your mistakes. Focus on operator and comma spacing.`,
          type: 'warning',
        });
      }
      
      // Check recovery rate improvement
      const recentEvents = sessionsWithEvents.slice(-5);
      const olderEvents = sessionsWithEvents.slice(0, -5);
      
      if (recentEvents.length > 0 && olderEvents.length > 0) {
        const recentRecovery = recentEvents.reduce((s, sess) => s + (sess.eventSummary?.recoveryRate || 0), 0) / recentEvents.length;
        const olderRecovery = olderEvents.reduce((s, sess) => s + (sess.eventSummary?.recoveryRate || 0), 0) / olderEvents.length;
        
        if (recentRecovery > olderRecovery + 5) {
          result.push({
            icon: <Target className="w-4 h-4 text-primary" />,
            text: `Your error recovery rate improved from ${Math.round(olderRecovery)}% to ${Math.round(recentRecovery)}%!`,
            type: 'positive',
          });
        }
      }
    }
    
    // Analyze blind mode progress
    const blindSessions = sessions.filter(s => s.mode === 'blind' && s.blindAnalysis);
    if (blindSessions.length >= 2) {
      const sortedBlind = [...blindSessions].sort((a, b) => a.completedAt - b.completedAt);
      const firstBlind = sortedBlind[0];
      const lastBlind = sortedBlind[sortedBlind.length - 1];
      
      const recallImprovement = (lastBlind.blindAnalysis?.lineRecallRate || 0) - (firstBlind.blindAnalysis?.lineRecallRate || 0);
      if (recallImprovement > 10) {
        result.push({
          icon: <TrendingUp className="w-4 h-4 text-primary" />,
          text: `Blind mode recall improved from ${firstBlind.blindAnalysis?.lineRecallRate}% to ${lastBlind.blindAnalysis?.lineRecallRate}%!`,
          type: 'positive',
        });
      }
    }
    
    // Find most problematic line
    const lineCounts: Record<string, number> = {};
    sessions.forEach(sess => {
      sess.mistakes.lineMistakes.forEach(lm => {
        const key = `${sess.algorithmName}:Line ${lm.lineNumber}`;
        lineCounts[key] = (lineCounts[key] || 0) + lm.errorCount;
      });
    });
    
    const sortedLines = Object.entries(lineCounts).sort((a, b) => b[1] - a[1]);
    if (sortedLines.length > 0 && sortedLines[0][1] > 5) {
      result.push({
        icon: <AlertTriangle className="w-4 h-4 text-destructive" />,
        text: `${sortedLines[0][0]} is consistently your weakest spot with ${sortedLines[0][1]} total errors.`,
        type: 'warning',
      });
    }
    
    // Accuracy trend
    if (recentSessions.length >= 5) {
      const avgAccuracy = recentSessions.reduce((s, sess) => s + sess.accuracy, 0) / recentSessions.length;
      if (avgAccuracy >= 95) {
        result.push({
          icon: <Target className="w-4 h-4 text-green-500" />,
          text: `Outstanding! Your recent accuracy is ${Math.round(avgAccuracy)}%. Ready for blind mode challenges!`,
          type: 'positive',
        });
      }
    }
    
    return result.slice(0, 4); // Limit to 4 insights
  }, [sessions]);

  if (insights.length === 0) {
    return null;
  }

  return (
    <div className="glass-card p-5 mb-8">
      <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-yellow-500" />
        AI Insights
      </h3>
      <div className="grid md:grid-cols-2 gap-3">
        {insights.map((insight, index) => (
          <div 
            key={index}
            className={`flex items-start gap-3 p-3 rounded-lg ${
              insight.type === 'positive' ? 'bg-green-500/10' :
              insight.type === 'warning' ? 'bg-yellow-500/10' :
              'bg-muted'
            }`}
          >
            {insight.icon}
            <p className="text-sm text-muted-foreground">{insight.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
