import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

interface ShortcutOptions {
  enableNavigation?: boolean;
}

export function useKeyboardShortcuts(options: ShortcutOptions = {}) {
  const { enableNavigation = true } = options;
  const navigate = useNavigate();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }

    if (enableNavigation && (e.metaKey || e.ctrlKey)) {
      switch (e.key.toLowerCase()) {
        case 'h':
          e.preventDefault();
          navigate('/');
          break;
        case 'l':
          e.preventDefault();
          navigate('/library');
          break;
        case 'n':
          e.preventDefault();
          navigate('/add');
          break;
        case 'p':
          e.preventDefault();
          navigate('/progress');
          break;
      }
    }
  }, [navigate, enableNavigation]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

export const KEYBOARD_SHORTCUTS = [
  { keys: ['Ctrl', 'H'], description: 'Go to Home' },
  { keys: ['Ctrl', 'L'], description: 'Go to Library' },
  { keys: ['Ctrl', 'N'], description: 'Add new algorithm' },
  { keys: ['Ctrl', 'P'], description: 'View Progress' },
];
