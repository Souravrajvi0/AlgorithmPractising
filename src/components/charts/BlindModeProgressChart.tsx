import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import type { TypingSession } from '@/types';

interface BlindModeProgressChartProps {
  sessions: TypingSession[];
}

export const BlindModeProgressChart: React.FC<BlindModeProgressChartProps> = ({ sessions }) => {
  const data = sessions
    .filter(s => s.blindAnalysis)
    .map((session, index) => ({
      name: `#${index + 1}`,
      date: new Date(session.completedAt).toLocaleDateString(),
      lineRecall: session.blindAnalysis?.lineRecallRate || 0,
      mismatch: session.blindAnalysis?.lineMismatchScore || 0,
      forgotten: session.blindAnalysis?.forgottenLines.length || 0,
      inverted: session.blindAnalysis?.invertedConditionLines.length || 0,
      algorithm: session.algorithmName,
      accuracy: session.accuracy,
    }));

  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No blind mode data available
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main recall chart */}
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRecall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="name" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
          />
          <YAxis 
            domain={[0, 100]}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            label={{ value: '%', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--popover-foreground))',
            }}
            formatter={(value: number, name: string) => {
              const labels: Record<string, string> = {
                lineRecall: 'Line Recall',
                accuracy: 'Overall Accuracy',
              };
              return [`${value}%`, labels[name] || name];
            }}
            labelFormatter={(label, payload) => {
              if (payload && payload[0]) {
                return `${payload[0].payload.algorithm} - ${payload[0].payload.date}`;
              }
              return label;
            }}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="lineRecall"
            stroke="hsl(var(--primary))"
            fillOpacity={1}
            fill="url(#colorRecall)"
            name="Line Recall"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="accuracy"
            stroke="hsl(var(--accent))"
            fillOpacity={1}
            fill="url(#colorAccuracy)"
            name="Accuracy"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-3 bg-primary/10 rounded-lg text-center">
          <div className="text-2xl font-mono font-bold text-primary">
            {data.length > 0 ? data[data.length - 1].lineRecall : 0}%
          </div>
          <div className="text-xs text-muted-foreground">Latest Recall</div>
        </div>
        <div className="p-3 bg-muted rounded-lg text-center">
          <div className="text-2xl font-mono font-bold text-foreground">
            {data.length > 0 ? Math.round(data.reduce((s, d) => s + d.lineRecall, 0) / data.length) : 0}%
          </div>
          <div className="text-xs text-muted-foreground">Avg Recall</div>
        </div>
        <div className="p-3 bg-destructive/10 rounded-lg text-center">
          <div className="text-2xl font-mono font-bold text-destructive">
            {data.reduce((s, d) => s + d.forgotten, 0)}
          </div>
          <div className="text-xs text-muted-foreground">Total Forgotten Lines</div>
        </div>
        <div className="p-3 bg-accent/10 rounded-lg text-center">
          <div className="text-2xl font-mono font-bold text-accent">
            {data.reduce((s, d) => s + d.inverted, 0)}
          </div>
          <div className="text-xs text-muted-foreground">Inverted Conditions</div>
        </div>
      </div>
    </div>
  );
};
