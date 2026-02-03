import React from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';

interface HabitStrengthRadarProps {
  habitStrengths: Record<string, number>;
}

const CATEGORY_LABELS: Record<string, string> = {
  spacing: 'Spacing',
  brace: 'Braces',
  keyword: 'Keywords',
  operator: 'Operators',
  indentation: 'Indentation',
  typo: 'Typos',
};

export const HabitStrengthRadar: React.FC<HabitStrengthRadarProps> = ({ habitStrengths }) => {
  const data = Object.entries(habitStrengths).map(([category, strength]) => ({
    category: CATEGORY_LABELS[category] || category,
    strength: Math.max(0, Math.min(100, strength)),
    fullMark: 100,
  }));

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={350}>
        <RadarChart data={data} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
          <PolarGrid stroke="hsl(var(--border))" />
          <PolarAngleAxis 
            dataKey="category" 
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
          />
          <PolarRadiusAxis 
            angle={30} 
            domain={[0, 100]} 
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
          />
          <Radar
            name="Habit Strength"
            dataKey="strength"
            stroke="hsl(var(--primary))"
            fill="hsl(var(--primary))"
            fillOpacity={0.3}
            strokeWidth={2}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--popover-foreground))',
            }}
            formatter={(value: number) => [`${value}%`, 'Habit Strength']}
          />
        </RadarChart>
      </ResponsiveContainer>
      
      {/* Legend with interpretation */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {data.map((item) => {
          const strength = item.strength;
          let interpretation = { label: 'Automatic', color: 'text-green-500' };
          if (strength < 60) interpretation = { label: 'Weak', color: 'text-destructive' };
          else if (strength < 80) interpretation = { label: 'Developing', color: 'text-yellow-500' };
          else if (strength < 95) interpretation = { label: 'Strong', color: 'text-primary' };
          
          return (
            <div key={item.category} className="flex items-center justify-between p-2 bg-muted rounded-lg">
              <span className="text-sm font-medium">{item.category}</span>
              <span className={`text-sm font-mono ${interpretation.color}`}>
                {strength}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
