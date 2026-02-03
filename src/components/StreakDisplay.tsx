import { Flame, Trophy, Clock } from "lucide-react";
import { useUserStats } from "@/hooks/useStats";

export function StreakDisplay() {
  const { data: stats, isLoading } = useUserStats();

  if (isLoading || !stats) {
    return null;
  }

  const formatTime = (ms: number) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="border border-border rounded-lg p-6 text-center">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted mx-auto mb-3">
          <Flame className="w-5 h-5 text-accent" />
        </div>
        <p className="text-2xl font-bold text-foreground" data-testid="text-current-streak">
          {stats.currentStreak}
        </p>
        <p className="text-sm text-muted-foreground">Day Streak</p>
      </div>

      <div className="border border-border rounded-lg p-6 text-center">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted mx-auto mb-3">
          <Trophy className="w-5 h-5 text-foreground" />
        </div>
        <p className="text-2xl font-bold text-foreground" data-testid="text-longest-streak">
          {stats.longestStreak}
        </p>
        <p className="text-sm text-muted-foreground">Best Streak</p>
      </div>

      <div className="border border-border rounded-lg p-6 text-center">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted mx-auto mb-3">
          <Clock className="w-5 h-5 text-foreground" />
        </div>
        <p className="text-2xl font-bold text-foreground" data-testid="text-total-time">
          {formatTime(stats.totalPracticeTimeMs)}
        </p>
        <p className="text-sm text-muted-foreground">Practice Time</p>
      </div>
    </div>
  );
}
