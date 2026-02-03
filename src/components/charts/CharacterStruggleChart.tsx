import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { TypingSession } from '@/types';

interface CharacterStruggleChartProps {
  sessions: TypingSession[];
}

export const CharacterStruggleChart: React.FC<CharacterStruggleChartProps> = ({ sessions }) => {
  // Aggregate character mistakes across all sessions
  const characterData = useMemo(() => {
    const charCounts: Record<string, number> = {};
    
    sessions.forEach(session => {
      session.mistakes.characterMistakes.forEach(m => {
        const displayChar = m.char === ' ' ? '␣' : m.char === '\n' ? '↵' : m.char;
        charCounts[displayChar] = (charCounts[displayChar] || 0) + m.count;
      });
    });
    
    return Object.entries(charCounts)
      .map(([char, count]) => ({ char, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);
  }, [sessions]);

  if (characterData.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No character mistake data available
      </div>
    );
  }

  // Color categories
  const getCharCategory = (char: string) => {
    if (['{', '}', '(', ')', '[', ']', '<', '>'].includes(char)) return 'brace';
    if (['=', '+', '-', '*', '/', '%', '!', '&', '|'].includes(char)) return 'operator';
    if (['␣', '↵'].includes(char)) return 'whitespace';
    if ([';', ',', '.', ':'].includes(char)) return 'punctuation';
    return 'other';
  };

  const categoryColors: Record<string, string> = {
    brace: 'hsl(var(--chart-1))',
    operator: 'hsl(var(--chart-2))',
    whitespace: 'hsl(var(--chart-3))',
    punctuation: 'hsl(var(--chart-4))',
    other: 'hsl(var(--chart-5))',
  };

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={characterData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="char" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={14}
            fontFamily="monospace"
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            label={{ value: 'Total Mistakes', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--popover-foreground))',
            }}
            formatter={(value: number) => [`${value} mistakes`, 'Count']}
            labelFormatter={(label) => `Character: "${label}"`}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {characterData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={categoryColors[getCharCategory(entry.char)]} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Category Legend */}
      <div className="flex flex-wrap gap-4 justify-center pt-2">
        {Object.entries({
          brace: 'Braces',
          operator: 'Operators',
          whitespace: 'Whitespace',
          punctuation: 'Punctuation',
          other: 'Other',
        }).map(([key, label]) => (
          <div key={key} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded" 
              style={{ backgroundColor: categoryColors[key] }}
            />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
