import { useNavigate } from 'react-router-dom';
import { Play, BarChart3, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { CategoryBadge } from './CategoryBadge';
import { useDeleteAlgorithm } from '@/hooks/useAlgorithms';
import type { Algorithm, AlgorithmStats } from '@/types';

interface AlgorithmCardProps {
  algorithm: Algorithm & { difficulty?: string | null };
  stats: AlgorithmStats;
  onDeleted?: () => void;
}

const difficultyColors: Record<string, string> = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export const AlgorithmCard = ({ algorithm, stats, onDeleted }: AlgorithmCardProps) => {
  const navigate = useNavigate();
  const deleteAlgorithm = useDeleteAlgorithm();

  const handlePractice = () => {
    navigate(`/practice/${algorithm.id}`);
  };

  const handleEdit = () => {
    navigate(`/edit/${algorithm.id}`);
  };

  const handleViewStats = () => {
    if (stats.sessions.length > 0) {
      navigate(`/analysis/${stats.sessions[0].id}`);
    }
  };

  const handleDelete = () => {
    deleteAlgorithm.mutate(algorithm.id, {
      onSuccess: () => onDeleted?.(),
    });
  };

  const difficulty = algorithm.difficulty || 'medium';

  return (
    <div className="border border-border rounded-lg p-5 hover:border-foreground/30 transition-all duration-200 group" data-testid={`card-algorithm-${algorithm.id}`}>
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate" data-testid={`text-algorithm-name-${algorithm.id}`}>
            {algorithm.name}
          </h3>
          <div className="flex items-center gap-2 mt-2">
            <CategoryBadge category={algorithm.category} />
            <Badge variant="secondary" className={`text-xs capitalize ${difficultyColors[difficulty]}`} data-testid={`badge-difficulty-${algorithm.id}`}>
              {difficulty}
            </Badge>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleEdit} data-testid={`button-edit-${algorithm.id}`}>
            <Pencil className="w-4 h-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" data-testid={`button-delete-${algorithm.id}`}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Algorithm</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{algorithm.name}"? This will also delete all typing sessions and statistics. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4 text-center">
        <div className="bg-muted rounded-lg p-2">
          <div className="text-lg font-mono font-bold text-foreground" data-testid={`text-sessions-${algorithm.id}`}>
            {stats.totalAttempts}
          </div>
          <div className="text-xs text-muted-foreground">Sessions</div>
        </div>
        <div className="bg-muted rounded-lg p-2">
          <div className="text-lg font-mono font-bold text-foreground" data-testid={`text-accuracy-${algorithm.id}`}>
            {stats.averageAccuracy > 0 ? `${stats.averageAccuracy}%` : '—'}
          </div>
          <div className="text-xs text-muted-foreground">Accuracy</div>
        </div>
        <div className="bg-muted rounded-lg p-2">
          <div className="text-lg font-mono font-bold text-accent" data-testid={`text-wpm-${algorithm.id}`}>
            {stats.bestWpm > 0 ? stats.bestWpm : '—'}
          </div>
          <div className="text-xs text-muted-foreground">Best WPM</div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handlePractice} className="flex-1 gap-2" size="sm" data-testid={`button-practice-${algorithm.id}`}>
          <Play className="w-4 h-4" />
          Practice
        </Button>
        {stats.totalAttempts > 0 && (
          <Button onClick={handleViewStats} variant="outline" size="sm" className="gap-2" data-testid={`button-stats-${algorithm.id}`}>
            <BarChart3 className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
};
