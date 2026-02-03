import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { TypingSession } from '@/types';

interface WpmAccuracyChartProps {
  sessions: TypingSession[];
  height?: number;
}

export const WpmAccuracyChart: React.FC<WpmAccuracyChartProps> = ({ sessions, height = 350 }) => {
  if (sessions.length === 0) {
    return (
      <div className="h-[350px] flex items-center justify-center text-muted-foreground">
        No sessions to display
      </div>
    );
  }

  const data = sessions.map((session, index) => ({
    name: `#${index + 1}`,
    date: new Date(session.completedAt).toLocaleDateString(),
    wpm: session.netWpm,
    accuracy: session.accuracy,
    algorithm: session.algorithmName,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis 
          dataKey="name" 
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
        />
        <YAxis 
          yAxisId="left" 
          stroke="hsl(var(--primary))"
          fontSize={12}
          label={{ value: 'WPM', angle: -90, position: 'insideLeft', fill: 'hsl(var(--primary))' }}
        />
        <YAxis 
          yAxisId="right" 
          orientation="right" 
          domain={[0, 100]}
          stroke="hsl(var(--accent))"
          fontSize={12}
          label={{ value: 'Accuracy %', angle: 90, position: 'insideRight', fill: 'hsl(var(--accent))' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--popover))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            color: 'hsl(var(--popover-foreground))',
          }}
          formatter={(value: number, name: string) => [
            name === 'wpm' ? `${value} WPM` : `${value}%`,
            name === 'wpm' ? 'Speed' : 'Accuracy'
          ]}
          labelFormatter={(label, payload) => {
            if (payload && payload[0]) {
              return `${payload[0].payload.algorithm} - ${payload[0].payload.date}`;
            }
            return label;
          }}
        />
        <Legend />
        <Line
          yAxisId="left"
          type="monotone"
          dataKey="wpm"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }}
          activeDot={{ r: 6 }}
          name="WPM"
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="accuracy"
          stroke="hsl(var(--accent))"
          strokeWidth={2}
          dot={{ fill: 'hsl(var(--accent))', strokeWidth: 2 }}
          activeDot={{ r: 6 }}
          name="Accuracy"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
