import { Link } from 'react-router-dom';
import { Plus, Target, TrendingUp, Zap, Loader2, Code, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StreakDisplay } from '@/components/StreakDisplay';
import { useAlgorithms } from '@/hooks/useAlgorithms';
import { useSessions } from '@/hooks/useSessions';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

const Index = () => {
  useKeyboardShortcuts();
  
  const { data: algorithms = [], isLoading: algorithmsLoading } = useAlgorithms();
  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();

  const isLoading = algorithmsLoading || sessionsLoading;

  const globalMistakes = sessions.reduce((acc: Record<string, number>, session) => {
    session.mistakes?.characterMistakes?.forEach((m: any) => {
      acc[m.char] = (acc[m.char] || 0) + m.count;
    });
    return acc;
  }, {});

  const mistakesList = Object.entries(globalMistakes)
    .map(([char, count]) => ({ char, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const avgAccuracy = sessions.length > 0
    ? Math.round(sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length)
    : 0;
  const bestWpm = sessions.length > 0
    ? Math.max(...sessions.map(s => s.netWpm))
    : 0;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl animate-fade-in">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted mb-8 mx-auto block w-fit">
        <span className="text-sm text-muted-foreground">Master algorithm typing with spaced repetition</span>
        <Link to="/daily" className="text-sm font-medium text-accent hover:underline inline-flex items-center gap-1">
          Learn more <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground" data-testid="text-hero-title">
          The typing trainer for{' '}
          <span className="text-accent">DSA algorithms</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8">
          Build muscle memory for C++ algorithms. Practice daily with spaced repetition to remember algorithms long-term and type faster in interviews.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-3 mb-12">
        <Link to="/daily">
          <Button size="lg" className="w-full sm:w-auto gap-2 h-12 px-8" data-testid="button-daily-practice">
            Start Daily Practice
          </Button>
        </Link>
        <Link to="/library">
          <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 h-12 px-8" data-testid="button-view-library">
            View Library
          </Button>
        </Link>
      </div>

      <div className="flex justify-center gap-2 mb-16">
        <Link to="/library">
          <Button variant="secondary" size="sm" className="rounded-full">
            All ({algorithms.length})
          </Button>
        </Link>
        <Link to="/daily">
          <Button variant="ghost" size="sm" className="rounded-full">
            Due Today
          </Button>
        </Link>
        <Link to="/progress">
          <Button variant="ghost" size="sm" className="rounded-full">
            Progress
          </Button>
        </Link>
      </div>

      <div className="mb-12">
        <StreakDisplay />
      </div>

      {sessions.length > 0 && (
        <div className="mb-12">
          <h2 className="text-lg font-semibold text-foreground mb-6">Practice Stats</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-foreground">Sessions</span>
              </div>
              <div className="w-full bg-foreground rounded-full h-2 mb-2"></div>
              <div className="flex justify-between items-baseline">
                <span className="text-2xl font-bold text-foreground" data-testid="text-sessions-count">{sessions.length}</span>
                <span className="text-sm text-muted-foreground">total</span>
              </div>
            </div>
            <div className="border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-foreground">Best WPM</span>
              </div>
              <div className="w-full bg-foreground rounded-full h-2 mb-2"></div>
              <div className="flex justify-between items-baseline">
                <span className="text-2xl font-bold text-foreground" data-testid="text-best-wpm">{bestWpm}</span>
                <span className="text-sm text-muted-foreground">words/min</span>
              </div>
            </div>
            <div className="border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-foreground">Avg Accuracy</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2 mb-2">
                <div 
                  className="bg-foreground rounded-full h-2" 
                  style={{ width: `${avgAccuracy}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-2xl font-bold text-foreground" data-testid="text-avg-accuracy">{avgAccuracy}%</span>
                <span className="text-sm text-muted-foreground">accuracy</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {mistakesList.length > 0 && (
        <div className="border border-border rounded-lg p-6 mb-12">
          <h3 className="font-semibold text-foreground mb-4">Characters You Struggle With</h3>
          <div className="flex flex-wrap gap-2">
            {mistakesList.map((m, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted text-foreground rounded-md font-mono text-sm"
                data-testid={`badge-mistake-${i}`}
              >
                {m.char === ' ' ? '␣' : m.char === '\n' ? '↵' : m.char}
                <span className="text-xs text-muted-foreground">x{m.count}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <div className="border border-border rounded-lg p-6">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-4">
            <Plus className="w-5 h-5 text-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">Add Your Algorithms</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Paste any C++ DSA solution. Organize by category. Practice what you're learning.
          </p>
        </div>
        <div className="border border-border rounded-lg p-6">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-4">
            <Code className="w-5 h-5 text-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">Monkeytype-Style Practice</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Real-time feedback. WPM & CPM tracking. Strict mode respects indentation.
          </p>
        </div>
        <div className="border border-border rounded-lg p-6">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-4">
            <TrendingUp className="w-5 h-5 text-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">Spaced Repetition</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Anki-style scheduling. Practice 3 algorithms daily. Remember algorithms long-term.
          </p>
        </div>
      </div>

    </div>
  );
};

export default Index;
