import React from 'react';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

const categoryStyles: Record<Category, string> = {
  array: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  dp: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  graph: 'bg-green-500/20 text-green-400 border-green-500/30',
  tree: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  misc: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

const categoryLabels: Record<Category, string> = {
  array: 'Array',
  dp: 'DP',
  graph: 'Graph',
  tree: 'Tree',
  misc: 'Misc',
};

interface CategoryBadgeProps {
  category: Category;
  className?: string;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({ category, className }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        categoryStyles[category],
        className
      )}
    >
      {categoryLabels[category]}
    </span>
  );
};
