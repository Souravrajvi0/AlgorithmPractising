import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { TypingSession } from '@/types';

interface MistakeStackedChartProps {
  sessions: TypingSession[];
}

export const MistakeStackedChart: React.FC<MistakeStackedChartProps> = ({ sessions }) => {
  // Filter sessions that have eventSummary data
  const sessionsWithEvents = sessions.filter(s => s.eventSummary);
  
  if (sessionsWithEvents.length === 0) {
    return (
      <div className="h-[350px] flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <p>No event-level data available yet.</p>
          <p className="text-sm mt-2">Complete more sessions to see mistake breakdown.</p>
        </div>
      </div>
    );
  }

  const data = sessionsWithEvents.map((session, index) => ({
    name: `#${index + 1}`,
    date: new Date(session.completedAt).toLocaleDateString(),
    raw: session.eventSummary?.rawMistakesTotal || 0,
    recovered: session.eventSummary?.recoveredMistakesTotal || 0,
    final: session.eventSummary?.finalMistakesTotal || 0,
    algorithm: session.algorithmName,
    recoveryRate: session.eventSummary?.recoveryRate || 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis 
          dataKey="name" 
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
        />
        <YAxis 
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          label={{ value: 'Mistakes', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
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
              raw: 'Raw (Initially Wrong)',
              recovered: 'Recovered (Fixed)',
              final: 'Final (Unfixed)',
            };
            return [value, labels[name] || name];
          }}
          labelFormatter={(label, payload) => {
            if (payload && payload[0]) {
              const item = payload[0].payload;
              return `${item.algorithm} - ${item.date} (${item.recoveryRate}% recovery)`;
            }
            return label;
          }}
        />
        <Legend 
          formatter={(value) => {
            const labels: Record<string, string> = {
              raw: 'Raw Mistakes',
              recovered: 'Recovered',
              final: 'Unfixed',
            };
            return labels[value] || value;
          }}
        />
        <Bar dataKey="raw" stackId="a" fill="hsl(var(--destructive))" name="raw" radius={[0, 0, 0, 0]} />
        <Bar dataKey="recovered" stackId="b" fill="hsl(var(--primary))" name="recovered" radius={[0, 0, 0, 0]} />
        <Bar dataKey="final" stackId="c" fill="hsl(var(--accent))" name="final" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};
