import { Link, useLocation } from 'react-router-dom';
import { Terminal, Plus, Library, TrendingUp, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '@/components/ui/button';

export const Header = () => {
  const location = useLocation();

  const navItems = [
    { path: '/daily', label: 'Daily', icon: Calendar },
    { path: '/add', label: 'Add', icon: Plus },
    { path: '/library', label: 'Library', icon: Library },
    { path: '/progress', label: 'Progress', icon: TrendingUp },
  ];

  return (
    <header className="border-b border-border bg-background sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity" data-testid="link-home">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <Terminal className="w-4 h-4 text-accent-foreground" />
          </div>
          <span className="text-lg font-semibold text-foreground">CodeType</span>
        </Link>

        <nav className="flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'text-sm font-medium transition-colors',
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                data-testid={`link-${item.label.toLowerCase()}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/daily">
            <Button size="sm" className="gap-1">
              Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
};
