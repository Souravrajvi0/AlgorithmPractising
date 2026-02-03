import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, BarChart3, Activity, Brain, Calendar, Target, Zap } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WpmAccuracyChart } from '@/components/charts/WpmAccuracyChart';
import { MistakeStackedChart } from '@/components/charts/MistakeStackedChart';
import { HabitStrengthRadar } from '@/components/charts/HabitStrengthRadar';
import { LineStruggleHeatmap } from '@/components/charts/LineStruggleHeatmap';
import { CharacterStruggleChart } from '@/components/charts/CharacterStruggleChart';
import { BlindModeProgressChart } from '@/components/charts/BlindModeProgressChart';
import { PracticeCalendar } from '@/components/charts/PracticeCalendar';
import { AiInsights } from '@/components/charts/AiInsights';
import { getSessions, getAlgorithms } from '@/lib/storage';
import type { TypingSession } from '@/types';

const Progress: React.FC = () => {
  const sessions = getSessions();
  const algorithms = getAlgorithms();
  
  // Sort sessions by date (oldest first for trend charts)
  const sortedSessions = useMemo(() => 
    [...sessions].sort((a, b) => a.completedAt - b.completedAt),
    [sessions]
  );

  // Get sessions by mode
  const visibleSessions = useMemo(() => 
    sortedSessions.filter(s => s.mode === 'visible' || !s.mode),
    [sortedSessions]
  );
  
  const blindSessions = useMemo(() => 
    sortedSessions.filter(s => s.mode === 'blind'),
    [sortedSessions]
  );

  // Calculate aggregate habit strengths from all sessions with eventSummary
  const aggregateHabitStrengths = useMemo(() => {
    const sessionsWithEvents = sessions.filter(s => s.eventSummary);
    if (sessionsWithEvents.length === 0) return null;
    
    const totals: Record<string, { raw: number; opportunities: number }> = {
      spacing: { raw: 0, opportunities: 0 },
      brace: { raw: 0, opportunities: 0 },
      keyword: { raw: 0, opportunities: 0 },
      operator: { raw: 0, opportunities: 0 },
      indentation: { raw: 0, opportunities: 0 },
      typo: { raw: 0, opportunities: 0 },
    };
    
    sessionsWithEvents.forEach(session => {
      if (!session.eventSummary) return;
      Object.entries(session.eventSummary.categories).forEach(([cat, stats]) => {
        totals[cat].raw += stats.raw;
        // Estimate opportunities from the session
        totals[cat].opportunities += session.totalChars / 6; // rough estimate
      });
    });
    
    const strengths: Record<string, number> = {};
    Object.entries(totals).forEach(([cat, data]) => {
      strengths[cat] = data.opportunities > 0 
        ? Math.round((1 - (data.raw / data.opportunities)) * 100)
        : 100;
    });
    
    return strengths;
  }, [sessions]);

  if (sessions.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <BarChart3 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">No Practice Data Yet</h2>
        <p className="text-muted-foreground mb-6">
          Complete some typing sessions to see your progress analytics!
        </p>
        <Link 
          to="/library" 
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition"
        >
          <Target className="w-5 h-5" />
          Start Practicing
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-primary" />
          Progress Analytics
        </h1>
        <p className="text-muted-foreground">
          Track your typing improvement across {sessions.length} session{sessions.length !== 1 ? 's' : ''} 
          {' '}for {algorithms.length} algorithm{algorithms.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-4 text-center">
          <Zap className="w-6 h-6 mx-auto text-primary mb-2" />
          <div className="text-2xl font-mono font-bold text-primary">
            {sessions.length > 0 ? Math.round(sessions.reduce((s, sess) => s + sess.netWpm, 0) / sessions.length) : 0}
          </div>
          <div className="text-sm text-muted-foreground">Avg WPM</div>
        </div>
        <div className="glass-card p-4 text-center">
          <Target className="w-6 h-6 mx-auto text-accent mb-2" />
          <div className="text-2xl font-mono font-bold text-accent">
            {sessions.length > 0 ? Math.round(sessions.reduce((s, sess) => s + sess.accuracy, 0) / sessions.length) : 0}%
          </div>
          <div className="text-sm text-muted-foreground">Avg Accuracy</div>
        </div>
        <div className="glass-card p-4 text-center">
          <Activity className="w-6 h-6 mx-auto text-foreground mb-2" />
          <div className="text-2xl font-mono font-bold text-foreground">
            {sessions.filter(s => s.eventSummary).reduce((sum, s) => sum + (s.eventSummary?.recoveryRate || 0), 0) / 
              Math.max(1, sessions.filter(s => s.eventSummary).length) || 0}%
          </div>
          <div className="text-sm text-muted-foreground">Avg Recovery</div>
        </div>
        <div className="glass-card p-4 text-center">
          <Brain className="w-6 h-6 mx-auto text-primary mb-2" />
          <div className="text-2xl font-mono font-bold text-primary">
            {blindSessions.length > 0 
              ? Math.round(blindSessions.reduce((s, sess) => s + (sess.blindAnalysis?.lineRecallRate || 0), 0) / blindSessions.length)
              : '—'}
            {blindSessions.length > 0 && '%'}
          </div>
          <div className="text-sm text-muted-foreground">Blind Recall</div>
        </div>
      </div>

      {/* AI Insights */}
      <AiInsights sessions={sessions} />

      {/* Tabs for different graph categories */}
      <Tabs defaultValue="speed" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7">
          <TabsTrigger value="speed" className="gap-1">
            <Zap className="w-4 h-4 hidden sm:block" />
            Speed
          </TabsTrigger>
          <TabsTrigger value="mistakes" className="gap-1">
            <Activity className="w-4 h-4 hidden sm:block" />
            Mistakes
          </TabsTrigger>
          <TabsTrigger value="habits" className="gap-1">
            <Target className="w-4 h-4 hidden sm:block" />
            Habits
          </TabsTrigger>
          <TabsTrigger value="lines" className="gap-1">
            Lines
          </TabsTrigger>
          <TabsTrigger value="chars" className="hidden lg:flex gap-1">
            Chars
          </TabsTrigger>
          <TabsTrigger value="blind" className="hidden lg:flex gap-1">
            <Brain className="w-4 h-4" />
            Blind
          </TabsTrigger>
          <TabsTrigger value="calendar" className="hidden lg:flex gap-1">
            <Calendar className="w-4 h-4" />
            Calendar
          </TabsTrigger>
        </TabsList>

        {/* Speed & Accuracy Tab */}
        <TabsContent value="speed" className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Speed & Accuracy Over Time
            </h3>
            <WpmAccuracyChart sessions={sortedSessions} />
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h3 className="font-semibold text-lg mb-4">Visible Mode Progress</h3>
              <WpmAccuracyChart sessions={visibleSessions} height={250} />
            </div>
            <div className="glass-card p-6">
              <h3 className="font-semibold text-lg mb-4">Blind Mode Progress</h3>
              {blindSessions.length > 0 ? (
                <WpmAccuracyChart sessions={blindSessions} height={250} />
              ) : (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  No blind mode sessions yet
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Mistakes Tab */}
        <TabsContent value="mistakes" className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" />
              Raw vs Recovered vs Final Mistakes
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Even with perfect final accuracy, reducing raw mistakes = habits becoming automatic
            </p>
            <MistakeStackedChart sessions={sortedSessions} />
          </div>
        </TabsContent>

        {/* Habits Tab */}
        <TabsContent value="habits" className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Habit Strength by Category
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Higher scores = more automatic. Lower scores = needs conscious effort.
            </p>
            {aggregateHabitStrengths ? (
              <HabitStrengthRadar habitStrengths={aggregateHabitStrengths} />
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Complete more sessions to see habit analysis
              </div>
            )}
          </div>
        </TabsContent>

        {/* Lines Tab */}
        <TabsContent value="lines" className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-lg mb-4">Line-Level Struggle Heatmap</h3>
            <p className="text-sm text-muted-foreground mb-4">
              See which lines consistently cause problems across sessions
            </p>
            <LineStruggleHeatmap sessions={sessions} algorithms={algorithms} />
          </div>
        </TabsContent>

        {/* Characters Tab */}
        <TabsContent value="chars" className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-lg mb-4">Character-Level Struggle Analysis</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Which symbols and characters cause the most typing issues
            </p>
            <CharacterStruggleChart sessions={sessions} />
          </div>
        </TabsContent>

        {/* Blind Mode Tab */}
        <TabsContent value="blind" className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              Memory Recall Progress (Blind Mode)
            </h3>
            {blindSessions.length > 0 ? (
              <BlindModeProgressChart sessions={blindSessions} />
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Complete blind mode sessions to track memory recall
              </div>
            )}
          </div>
        </TabsContent>

        {/* Calendar Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Practice Discipline Calendar
            </h3>
            <PracticeCalendar sessions={sessions} />
          </div>
        </TabsContent>
      </Tabs>

      {/* Mobile tabs for remaining sections */}
      <div className="lg:hidden mt-6 space-y-6">
        <div className="glass-card p-6">
          <h3 className="font-semibold text-lg mb-4">Character Struggles</h3>
          <CharacterStruggleChart sessions={sessions} />
        </div>
        
        {blindSessions.length > 0 && (
          <div className="glass-card p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              Blind Mode Memory
            </h3>
            <BlindModeProgressChart sessions={blindSessions} />
          </div>
        )}
        
        <div className="glass-card p-6">
          <h3 className="font-semibold text-lg mb-4">Practice Calendar</h3>
          <PracticeCalendar sessions={sessions} />
        </div>
      </div>
    </div>
  );
};

export default Progress;
