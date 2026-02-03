import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { TypingSession } from '@/types';

interface ProgressChartProps {
  sessions: TypingSession[];
  metric: 'wpm' | 'accuracy';
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ sessions, metric }) => {
  if (sessions.length < 2) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Complete more sessions to see progress trends
      </div>
    );
  }

  const data = sessions
    .slice()
    .reverse()
    .slice(-10)
    .map((session, index) => ({
      attempt: index + 1,
      wpm: session.netWpm,
      accuracy: session.accuracy,
      date: new Date(session.completedAt).toLocaleDateString(),
    }));

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="attempt"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />
          <YAxis
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          {metric === 'wpm' ? (
            <Line
              type="monotone"
              dataKey="wpm"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0 }}
              activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
            />
          ) : (
            <Line
              type="monotone"
              dataKey="accuracy"
              stroke="hsl(var(--accent))"
              strokeWidth={2}
              dot={{ fill: 'hsl(var(--accent))', strokeWidth: 0 }}
              activeDot={{ r: 6, fill: 'hsl(var(--accent))' }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
