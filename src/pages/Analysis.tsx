import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Zap, Target, Clock, RotateCcw, TrendingUp, AlertTriangle, Brain, Eye, Pause, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ErrorHeatmap } from '@/components/ErrorHeatmap';
import { MistakeCharts } from '@/components/MistakeCharts';
import { ProgressChart } from '@/components/ProgressChart';
import { CategoryBadge } from '@/components/CategoryBadge';
import { StruggleAnalysis } from '@/components/StruggleAnalysis';
import { getSessionById, getSessionsForAlgorithm, getAlgorithmById, getGlobalMistakeStats } from '@/lib/storage';

const Analysis: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();

  const session = sessionId ? getSessionById(sessionId) : undefined;
  const algorithm = session ? getAlgorithmById(session.algorithmId) : undefined;
  const allSessions = session ? getSessionsForAlgorithm(session.algorithmId) : [];
  const globalMistakes = getGlobalMistakeStats();

  const suggestions = useMemo(() => {
    if (!session) return [];
    const tips: string[] = [];

    if (session.accuracy < 90) {
      tips.push('Focus on accuracy before speed. Slow down and type carefully.');
    }
    if (session.mistakes.bracketErrors > 3) {
      tips.push('Practice typing brackets and symbols: { } ( ) [ ] < >');
    }
    if (session.mistakes.indentationErrors > 2) {
      tips.push('Pay attention to indentation. Use Tab consistently.');
    }
    if (session.mistakes.keywordMistakes.length > 0) {
      const topKeyword = session.mistakes.keywordMistakes[0];
      tips.push(`Practice typing "${topKeyword.keyword}" - you often mistype it.`);
    }
    if (session.pausePositions.length > 3) {
      tips.push('You hesitated often. Practice the algorithm more to build muscle memory.');
    }
    if (session.mode === 'blind' && session.blindAnalysis) {
      if (session.blindAnalysis.lineRecallRate < 80) {
        tips.push('Your line recall is below 80%. Review the algorithm and practice visible mode first.');
      }
      if (session.blindAnalysis.forgottenLines.length > 0) {
        tips.push(`You forgot lines: ${session.blindAnalysis.forgottenLines.join(', ')}. Focus on memorizing these.`);
      }
    }
    if (allSessions.length > 1) {
      const recent = allSessions[0];
      const previous = allSessions[1];
      if (recent.accuracy > previous.accuracy) {
        tips.push('Your accuracy is improving! Keep practicing.');
      }
    }

    return tips;
  }, [session, allSessions]);

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-semibold text-foreground mb-4">Session not found</h2>
        <Link to="/library">
          <Button variant="outline">Back to Library</Button>
        </Link>
      </div>
    );
  }

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const ModeIcon = session.mode === 'blind' ? Brain : Eye;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link to="/library">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Library
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">Session Analysis</h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary/10 text-primary text-xs">
                <ModeIcon className="w-3 h-3" />
                {session.mode === 'blind' ? 'Blind' : 'Visible'}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-muted-foreground">{session.algorithmName}</span>
              {algorithm && <CategoryBadge category={algorithm.category} />}
            </div>
          </div>
        </div>
        {algorithm && (
          <Link to={`/practice/${algorithm.id}`}>
            <Button className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Practice Again
            </Button>
          </Link>
        )}
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="glass-card p-5 text-center">
          <Zap className="w-6 h-6 mx-auto text-primary mb-2" />
          <div className="text-3xl font-mono font-bold text-primary stat-glow">{session.netWpm}</div>
          <div className="text-sm text-muted-foreground">Net WPM</div>
          <div className="text-xs text-muted-foreground mt-1">Raw: {session.rawWpm}</div>
        </div>
        <div className="glass-card p-5 text-center">
          <Target className="w-6 h-6 mx-auto text-accent mb-2" />
          <div className="text-3xl font-mono font-bold text-accent">{session.accuracy}%</div>
          <div className="text-sm text-muted-foreground">Accuracy</div>
          <div className="text-xs text-muted-foreground mt-1">
            {session.correctChars}/{session.totalChars}
          </div>
        </div>
        <div className="glass-card p-5 text-center">
          <Clock className="w-6 h-6 mx-auto text-foreground mb-2" />
          <div className="text-3xl font-mono font-bold text-foreground">{formatTime(session.timeMs)}</div>
          <div className="text-sm text-muted-foreground">Time</div>
          <div className="text-xs text-muted-foreground mt-1">{session.cpm} CPM</div>
        </div>
        <div className="glass-card p-5 text-center">
          <Pause className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
          <div className="text-3xl font-mono font-bold text-foreground">
            {session.longestPauseMs > 0 ? `${(session.longestPauseMs / 1000).toFixed(1)}s` : '—'}
          </div>
          <div className="text-sm text-muted-foreground">Longest Pause</div>
          <div className="text-xs text-muted-foreground mt-1">{session.pausePositions.length} pauses</div>
        </div>
        <div className="glass-card p-5 text-center">
          <AlertTriangle className="w-6 h-6 mx-auto text-destructive mb-2" />
          <div className="text-3xl font-mono font-bold text-destructive">
            {session.eventSummary?.rawMistakesTotal || (session.totalChars - session.correctChars)}
          </div>
          <div className="text-sm text-muted-foreground">Raw Mistakes</div>
          {session.eventSummary && (
            <div className="text-xs text-muted-foreground mt-1">
              {session.eventSummary.recoveryRate}% recovered
            </div>
          )}
        </div>
      </div>

      {/* Struggle Analysis (Event-Level) */}
      {session.eventSummary && session.eventSummary.rawMistakesTotal > 0 && (
        <div className="mb-8">
          <StruggleAnalysis
            eventSummary={session.eventSummary}
            algorithmName={session.algorithmName}
          />
        </div>
      )}

      {/* Blind Mode Analysis */}
      {session.mode === 'blind' && session.blindAnalysis && (
        <div className="glass-card p-5 mb-8">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            Memory Strength Analysis
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-mono font-bold text-primary">{session.blindAnalysis.lineRecallRate}%</div>
              <div className="text-sm text-muted-foreground">Line Recall Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-mono font-bold text-destructive">{session.blindAnalysis.lineMismatchScore}%</div>
              <div className="text-sm text-muted-foreground">Mismatch Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-mono font-bold text-foreground">{session.blindAnalysis.forgottenLines.length}</div>
              <div className="text-sm text-muted-foreground">Lines Forgotten</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-mono font-bold text-accent">{session.blindAnalysis.invertedConditionLines.length}</div>
              <div className="text-sm text-muted-foreground">Inverted Conditions</div>
            </div>
          </div>
          {session.blindAnalysis.forgottenLines.length > 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              Forgotten lines: {session.blindAnalysis.forgottenLines.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Tabs for Analysis */}
      <Tabs defaultValue="mistakes" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="mistakes">Mistakes</TabsTrigger>
          <TabsTrigger value="heatmap">Error Heatmap</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="mistakes">
          <MistakeCharts
            characterMistakes={session.mistakes.characterMistakes}
            keywordMistakes={session.mistakes.keywordMistakes}
            indentationErrors={session.mistakes.indentationErrors}
            bracketErrors={session.mistakes.bracketErrors}
          />
        </TabsContent>

        <TabsContent value="heatmap">
          <div className="glass-card p-5">
            <h3 className="font-semibold text-foreground mb-4">Lines with Most Errors</h3>
            <ErrorHeatmap lineMistakes={session.mistakes.lineMistakes} />
          </div>
        </TabsContent>

        <TabsContent value="progress">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-card p-5">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                WPM Trend
              </h3>
              <ProgressChart sessions={allSessions} metric="wpm" />
            </div>
            <div className="glass-card p-5">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-accent" />
                Accuracy Trend
              </h3>
              <ProgressChart sessions={allSessions} metric="accuracy" />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="mt-8 glass-card p-5">
          <h3 className="font-semibold text-foreground mb-4">💡 Suggestions for Improvement</h3>
          <ul className="space-y-2">
            {suggestions.map((tip, i) => (
              <li key={i} className="text-muted-foreground flex items-start gap-2">
                <span className="text-primary">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Global Stats */}
      {globalMistakes.length > 0 && (
        <div className="mt-6 glass-card p-5">
          <h3 className="font-semibold text-foreground mb-4">🌐 Your Overall Weak Spots</h3>
          <div className="flex flex-wrap gap-2">
            {globalMistakes.slice(0, 8).map((m, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-3 py-1 bg-destructive/10 text-destructive rounded-full text-sm font-mono"
              >
                {m.char === ' ' ? '␣' : m.char === '\n' ? '↵' : m.char}
                <span className="text-xs opacity-70">×{m.count}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analysis;