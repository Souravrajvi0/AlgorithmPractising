import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, Library as LibraryIcon, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlgorithmCard } from '@/components/AlgorithmCard';
import { useAlgorithms } from '@/hooks/useAlgorithms';
import { useSessions } from '@/hooks/useSessions';
import type { Category, AlgorithmStats, ModeStats, TypingSession } from '@/types';

type SortOption = 'recent' | 'most-practiced' | 'least-practiced' | 'most-mistakes' | 'name';

function calculateModeStats(sessions: TypingSession[]): ModeStats {
  if (sessions.length === 0) {
    return { lastWpm: 0, bestWpm: 0, avgWpm: 0, lastAccuracy: 0, bestAccuracy: 0, avgAccuracy: 0, attempts: 0 };
  }
  const sortedByDate = [...sessions].sort((a, b) => b.completedAt - a.completedAt);
  const lastSession = sortedByDate[0];
  const totalWpm = sessions.reduce((sum, s) => sum + s.netWpm, 0);
  const totalAccuracy = sessions.reduce((sum, s) => sum + s.accuracy, 0);
  return {
    lastWpm: lastSession.netWpm,
    bestWpm: Math.max(...sessions.map(s => s.netWpm)),
    avgWpm: Math.round(totalWpm / sessions.length),
    lastAccuracy: lastSession.accuracy,
    bestAccuracy: Math.max(...sessions.map(s => s.accuracy)),
    avgAccuracy: Math.round(totalAccuracy / sessions.length),
    attempts: sessions.length,
  };
}

function calculateStats(algorithmId: string, allSessions: TypingSession[]): AlgorithmStats {
  const sessions = allSessions.filter(s => s.algorithmId === algorithmId).sort((a, b) => b.completedAt - a.completedAt);
  const visibleSessions = sessions.filter(s => s.mode === 'visible' || !s.mode);
  const blindSessions = sessions.filter(s => s.mode === 'blind');
  
  const charMistakes: Record<string, number> = {};
  sessions.forEach(session => {
    session.mistakes?.characterMistakes?.forEach((m: any) => {
      charMistakes[m.char] = (charMistakes[m.char] || 0) + m.count;
    });
  });
  
  const mistakeHeatmap = Object.entries(charMistakes)
    .map(([char, count]) => ({ char, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  if (sessions.length === 0) {
    return {
      totalAttempts: 0, averageAccuracy: 0, averageWpm: 0, bestWpm: 0,
      visibleStats: calculateModeStats([]), blindStats: calculateModeStats([]),
      lastPracticed: null, nextRecommendedPractice: null, recommendationReason: '',
      mistakeHeatmap, sessions: [],
    };
  }

  return {
    totalAttempts: sessions.length,
    averageAccuracy: Math.round(sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length),
    averageWpm: Math.round(sessions.reduce((sum, s) => sum + s.netWpm, 0) / sessions.length),
    bestWpm: Math.max(...sessions.map(s => s.netWpm)),
    visibleStats: calculateModeStats(visibleSessions),
    blindStats: calculateModeStats(blindSessions),
    lastPracticed: Math.max(...sessions.map(s => s.completedAt)),
    nextRecommendedPractice: null,
    recommendationReason: '',
    mistakeHeatmap,
    sessions,
  };
}

type DifficultyFilter = 'all' | 'easy' | 'medium' | 'hard';

const Library = () => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const { data: algorithms = [], isLoading: algorithmsLoading, refetch } = useAlgorithms();
  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();

  const algorithmsWithStats = useMemo(() => {
    return algorithms.map(algo => ({
      algorithm: algo,
      stats: calculateStats(algo.id, sessions),
    }));
  }, [algorithms, sessions]);

  const filteredAndSorted = useMemo(() => {
    let result = [...algorithmsWithStats];

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(({ algorithm }) =>
        algorithm.name.toLowerCase().includes(searchLower)
      );
    }

    if (categoryFilter !== 'all') {
      result = result.filter(({ algorithm }) => algorithm.category === categoryFilter);
    }

    if (difficultyFilter !== 'all') {
      result = result.filter(({ algorithm }) => {
        const diff = (algorithm as any).difficulty || 'medium';
        return diff === difficultyFilter;
      });
    }

    switch (sortBy) {
      case 'recent':
        result.sort((a, b) => b.algorithm.createdAt - a.algorithm.createdAt);
        break;
      case 'most-practiced':
        result.sort((a, b) => b.stats.totalAttempts - a.stats.totalAttempts);
        break;
      case 'least-practiced':
        result.sort((a, b) => a.stats.totalAttempts - b.stats.totalAttempts);
        break;
      case 'most-mistakes':
        result.sort((a, b) => (100 - b.stats.averageAccuracy) - (100 - a.stats.averageAccuracy));
        break;
      case 'name':
        result.sort((a, b) => a.algorithm.name.localeCompare(b.algorithm.name));
        break;
    }

    return result;
  }, [algorithmsWithStats, search, categoryFilter, difficultyFilter, sortBy]);

  const handleDeleted = () => {
    refetch();
  };

  const isLoading = algorithmsLoading || sessionsLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-library-title">Algorithm Library</h1>
          <p className="text-muted-foreground" data-testid="text-algorithm-count">
            {algorithms.length} algorithm{algorithms.length !== 1 ? 's' : ''} in your collection
          </p>
        </div>
        <Link to="/add">
          <Button className="gap-2" data-testid="button-add-algorithm">
            <Plus className="w-4 h-4" />
            Add Algorithm
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search algorithms..."
            className="pl-10 bg-card/50"
            data-testid="input-search"
          />
        </div>
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as Category | 'all')}>
          <SelectTrigger className="w-full sm:w-[150px]" data-testid="select-category">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="array">Array</SelectItem>
            <SelectItem value="dp">DP</SelectItem>
            <SelectItem value="graph">Graph</SelectItem>
            <SelectItem value="tree">Tree</SelectItem>
            <SelectItem value="misc">Misc</SelectItem>
          </SelectContent>
        </Select>
        <Select value={difficultyFilter} onValueChange={(v) => setDifficultyFilter(v as DifficultyFilter)}>
          <SelectTrigger className="w-full sm:w-[130px]" data-testid="select-difficulty">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
          <SelectTrigger className="w-full sm:w-[180px] bg-card/50" data-testid="select-sort">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Most Recent</SelectItem>
            <SelectItem value="most-practiced">Most Practiced</SelectItem>
            <SelectItem value="least-practiced">Least Practiced</SelectItem>
            <SelectItem value="most-mistakes">Most Mistakes</SelectItem>
            <SelectItem value="name">Name (A-Z)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredAndSorted.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAndSorted.map(({ algorithm, stats }) => (
            <AlgorithmCard 
              key={algorithm.id} 
              algorithm={algorithm} 
              stats={stats} 
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      ) : algorithms.length === 0 ? (
        <div className="text-center py-16">
          <LibraryIcon className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">No algorithms yet</h2>
          <p className="text-muted-foreground mb-6">
            Start by adding your first DSA algorithm to practice
          </p>
          <Link to="/add">
            <Button className="gap-2" data-testid="button-add-first">
              <Plus className="w-4 h-4" />
              Add Your First Algorithm
            </Button>
          </Link>
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          No algorithms match your search criteria
        </div>
      )}
    </div>
  );
};

export default Library;
