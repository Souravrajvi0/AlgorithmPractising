import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, CheckCircle, Clock, Target, ArrowRight, Loader2, Trophy, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { useUserStats } from '@/hooks/useStats';
import { formatInterval, getScoreLabel } from '@/lib/spacedRepetition';

interface AlgorithmWithSR {
  id: number;
  name: string;
  category: string;
  code: string;
  difficulty: string | null;
  nextReviewAt: string | null;
  easeFactor: number | null;
  interval: number | null;
  repetitions: number | null;
  lastScore: number | null;
  lastReviewedAt: string | null;
}

const difficultyColors: Record<string, string> = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const DailyPractice = () => {
  const navigate = useNavigate();
  
  const { data: stats } = useUserStats();
  const dailyGoal = stats?.dailyGoal ?? 3;
  
  const { data: dueAlgorithms = [], isLoading } = useQuery({
    queryKey: ['algorithms', 'due'],
    queryFn: async () => {
      const res = await fetch(`/api/algorithms/due?limit=${dailyGoal}`);
      if (!res.ok) throw new Error('Failed to fetch due algorithms');
      return res.json() as Promise<AlgorithmWithSR[]>;
    },
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const todayCompleted = useMemo(() => {
    if (stats?.todayDate === todayStr) {
      return stats.todayCompleted ?? 0;
    }
    return 0;
  }, [stats, todayStr]);

  const progress = Math.min(100, (todayCompleted / dailyGoal) * 100);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-foreground" data-testid="loader-daily" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1" data-testid="text-daily-title">
          Today's Algorithms
        </h1>
        <p className="text-muted-foreground" data-testid="text-daily-subtitle">
          Practice algorithms based on spaced repetition for optimal retention
        </p>
      </div>

      <div className="border border-border rounded-lg p-6 mb-8" data-testid="card-daily-goal">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
              <Target className="w-5 h-5 text-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Daily Goal</h2>
              <p className="text-sm text-muted-foreground" data-testid="text-progress">
                {todayCompleted} of {dailyGoal} algorithms completed
              </p>
            </div>
          </div>
          {todayCompleted >= dailyGoal && (
            <Badge variant="secondary" data-testid="badge-goal-complete">Goal Complete</Badge>
          )}
        </div>
        
        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-foreground transition-all duration-500"
            style={{ width: `${progress}%` }}
            data-testid="progress-bar"
          />
        </div>
      </div>

      {dueAlgorithms.length === 0 ? (
        <div className="border border-border rounded-lg p-8 text-center" data-testid="card-all-caught-up">
          <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-6 h-6 text-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">All caught up!</h3>
          <p className="text-muted-foreground mb-6">
            No algorithms due for review. Great job staying on top of your practice!
          </p>
          <Link to="/library">
            <Button variant="outline" className="gap-2" data-testid="button-browse-library">
              Browse Library
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground mb-4" data-testid="text-due-count">
            Due for Review ({dueAlgorithms.length})
          </h3>
          
          {dueAlgorithms.map((algo) => {
            const scoreInfo = algo.lastScore !== null ? getScoreLabel(algo.lastScore) : null;
            const difficulty = algo.difficulty || 'medium';
            
            return (
              <div 
                key={algo.id}
                className="border border-border rounded-lg p-4 transition-all hover:border-foreground/30"
                data-testid={`card-due-algorithm-${algo.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground" data-testid={`text-algo-name-${algo.id}`}>{algo.name}</h4>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs" data-testid={`badge-category-${algo.id}`}>
                        {algo.category}
                      </Badge>
                      <Badge variant="secondary" className={`text-xs capitalize ${difficultyColors[difficulty]}`} data-testid={`badge-difficulty-${algo.id}`}>
                        {difficulty}
                      </Badge>
                      {algo.interval !== null && algo.interval > 0 && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1" data-testid={`text-interval-${algo.id}`}>
                          <Clock className="w-3 h-3" />
                          {formatInterval(algo.interval)}
                        </span>
                      )}
                      {scoreInfo && (
                        <span className={`text-xs font-medium ${scoreInfo.color}`} data-testid={`text-score-${algo.id}`}>
                          {scoreInfo.label}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Button 
                      onClick={() => navigate(`/practice/${algo.id}?mode=daily`)}
                      className="gap-2"
                      data-testid={`button-practice-${algo.id}`}
                    >
                      <Play className="w-4 h-4" />
                      Practice
                    </Button>
                  </div>
                </div>
                
                {algo.repetitions !== null && algo.repetitions > 0 && (
                  <div className="mt-3 pt-3 border-t border-border flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1" data-testid={`text-reviews-${algo.id}`}>
                      <Zap className="w-4 h-4 text-accent" />
                      {algo.repetitions} reviews
                    </span>
                    {algo.lastReviewedAt && (
                      <span data-testid={`text-last-practiced-${algo.id}`}>
                        Last practiced: {new Date(algo.lastReviewedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 border border-border rounded-lg p-6" data-testid="card-sr-info">
        <h3 className="font-semibold text-foreground mb-4">How Spaced Repetition Works</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 bg-muted rounded-lg">
            <div className="font-medium text-foreground mb-1">Performance Score</div>
            <p className="text-muted-foreground">
              Based on your typing speed, accuracy, and mistakes. Higher scores = longer intervals.
            </p>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <div className="font-medium text-foreground mb-1">Smart Scheduling</div>
            <p className="text-muted-foreground">
              Algorithms you struggle with appear more often. Easy ones are spaced out further.
            </p>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <div className="font-medium text-foreground mb-1">Build Memory</div>
            <p className="text-muted-foreground">
              Regular practice at optimal intervals helps commit algorithms to long-term memory.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyPractice;
