import React from 'react';
import { Keyboard, Target, Clock, Zap, Hash, Brain, Eye } from 'lucide-react';
import type { PracticeMode } from '@/types';

interface StatsDisplayProps {
  rawWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  elapsedMs: number;
  isStarted: boolean;
  isCompleted: boolean;
  mode?: PracticeMode;
}

export const StatsDisplay: React.FC<StatsDisplayProps> = ({
  rawWpm,
  netWpm,
  cpm,
  accuracy,
  elapsedMs,
  isStarted,
  isCompleted,
  mode = 'visible',
}) => {
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const ModeIcon = mode === 'blind' ? Brain : Eye;
  const modeLabel = mode === 'blind' ? 'Blind' : 'Visible';

  return (
    <div className="space-y-2">
      {/* Mode indicator */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <ModeIcon className="w-4 h-4" />
        <span>{modeLabel} Mode</span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard
          icon={<Zap className="w-5 h-5" />}
          label="Net WPM"
          value={isStarted ? netWpm.toString() : '—'}
          highlight={isCompleted}
        />
        <StatCard
          icon={<Keyboard className="w-5 h-5" />}
          label="Raw WPM"
          value={isStarted ? rawWpm.toString() : '—'}
        />
        <StatCard
          icon={<Hash className="w-5 h-5" />}
          label="CPM"
          value={isStarted ? cpm.toString() : '—'}
        />
        <StatCard
          icon={<Target className="w-5 h-5" />}
          label="Accuracy"
          value={isStarted ? `${accuracy}%` : '—'}
          highlight={isCompleted && accuracy >= 95}
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          label="Time"
          value={formatTime(elapsedMs)}
        />
      </div>
    </div>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, highlight }) => (
  <div className="glass-card p-3 flex flex-col items-center gap-1">
    <div className="text-muted-foreground">{icon}</div>
    <div className={`text-xl font-mono font-bold ${highlight ? 'text-primary stat-glow' : 'text-foreground'}`}>
      {value}
    </div>
    <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
  </div>
);
