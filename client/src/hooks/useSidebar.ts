import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'mdp-sidebar';

function getInitialExpanded(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'expanded';
  } catch {
    return false;
  }
}

export function useSidebar() {
  const [expanded, setExpanded] = useState<boolean>(getInitialExpanded);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, expanded ? 'expanded' : 'collapsed');
    } catch {
      // Ignore storage access errors
    }
  }, [expanded]);

  const toggle = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  return { expanded, setExpanded, toggle };
}

